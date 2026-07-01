const fs = require("fs");
const os = require("os");
const path = require("path");
const { exec } = require("child_process");
const { GoogleGenAI } = require("@google/genai");
const R = require("redbean-node").R;
const dayjs = require("dayjs");
const axios = require("axios");

let ai = null;
if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

// Store cpu ticks for calculating cpu usage since the last check
const cpuHistory = {};

/**
 * Get total and idle CPU ticks
 * @returns {{idle: number, total: number}}
 */
function getCpuTicks() {
    const cpus = os.cpus();
    let idle = 0;
    let total = 0;
    for (const cpu of cpus) {
        for (const type in cpu.times) {
            total += cpu.times[type];
        }
        idle += cpu.times.idle;
    }
    return { idle, total };
}

/**
 * Run shell command and return output as promise
 * @param {string} cmd 
 * @param {string} cwd 
 * @returns {Promise<string>}
 */
function execPromise(cmd, cwd = undefined) {
    return new Promise((resolve, reject) => {
        exec(cmd, { cwd, timeout: 5000 }, (error, stdout, stderr) => {
            if (error) {
                reject(error);
            } else {
                resolve((stdout || stderr || "").toString().trim());
            }
        });
    });
}

/**
 * Retrieve local host metrics
 * @param {number} monitorId 
 * @returns {Promise<object>}
 */
async function retrieveLocalMetrics(monitorId) {
    // 1. CPU Usage
    const ticks = getCpuTicks();
    let cpuUsage = 10.0; // Default fallback
    if (cpuHistory[monitorId]) {
        const prev = cpuHistory[monitorId];
        const idleDiff = ticks.idle - prev.idle;
        const totalDiff = ticks.total - prev.total;
        if (totalDiff > 0) {
            cpuUsage = (1 - idleDiff / totalDiff) * 100;
        }
    }
    cpuHistory[monitorId] = ticks;

    // 2. Memory Usage
    const freeMem = os.freemem();
    const totalMem = os.totalmem();
    const memoryUsage = totalMem > 0 ? ((totalMem - freeMem) / totalMem) * 100 : 0;

    // 3. Disk Usage
    let diskUsage = 50.0; // Default fallback
    try {
        if (os.platform() === "win32") {
            const output = await execPromise("powershell -NoProfile -Command \"Get-CimInstance Win32_LogicalDisk | Where-Object {$_.DeviceID -eq 'C:'} | Select-Object -Property Size, FreeSpace | ConvertTo-Json\"");
            const data = JSON.parse(output);
            if (data && data.Size) {
                diskUsage = ((data.Size - data.FreeSpace) / data.Size) * 100;
            }
        } else {
            const output = await execPromise("df -k / | tail -1");
            const match = output.match(/(\d+)%/);
            if (match) {
                diskUsage = parseFloat(match[1]);
            }
        }
    } catch (err) {
        console.warn("Failed to retrieve disk usage, using fallback:", err.message);
    }

    // 4. Latency (ping local loopback or 8.8.8.8)
    let networkLatency = 10.0;
    try {
        const startTime = Date.now();
        await execPromise(os.platform() === "win32" ? "ping -n 1 8.8.8.8" : "ping -c 1 8.8.8.8");
        networkLatency = Date.now() - startTime;
    } catch (err) {
        networkLatency = 15.0; // Fallback
    }

    return {
        cpu: parseFloat(cpuUsage.toFixed(1)),
        memory: parseFloat(memoryUsage.toFixed(1)),
        disk: parseFloat(diskUsage.toFixed(1)),
        network_latency: parseFloat(networkLatency.toFixed(1)),
        response_time: networkLatency
    };
}

async function retrieveExporterMetrics(url, agentToken = "") {
    const startTime = Date.now();
    const headers = {};
    if (agentToken) {
        headers["X-SyncEngine-Token"] = agentToken;
    }
    const response = await axios.get(url, { headers, timeout: 5000 });
    const responseTime = Date.now() - startTime;

    const data = response.data;
    if (data && typeof data === "object") {
        // If it is the new unified agent/SDK structure
        if (data.metrics && typeof data.metrics === "object") {
            return {
                cpu: parseFloat(data.metrics.cpu ?? 10),
                memory: parseFloat(data.metrics.memory ?? 20),
                disk: parseFloat(data.metrics.disk ?? 30),
                network_latency: parseFloat(data.metrics.network_latency ?? responseTime),
                response_time: responseTime,
                logs: data.logs || "",
                git: data.git || null
            };
        }
        
        // Backward compatibility: raw flat metrics JSON
        return {
            cpu: parseFloat(data.cpu ?? 10),
            memory: parseFloat(data.memory ?? 20),
            disk: parseFloat(data.disk ?? 30),
            network_latency: parseFloat(data.network_latency ?? responseTime),
            response_time: responseTime,
            logs: "",
            git: null
        };
    }
    throw new Error("Exporter endpoint did not return a valid metrics JSON object");
}

/**
 * Phase 1: Linear Regression & Time-to-Exhaustion
 * @param {number} monitorId 
 * @param {object} currentMetrics 
 * @param {number} intervalSeconds 
 * @returns {Promise<object|null>}
 */
async function checkExhaustion(monitorId, currentMetrics, intervalSeconds = 30) {
    const threeHoursAgo = dayjs().subtract(3, "hour").toISOString();
    
    // Fetch last 3 hours of metrics
    const beats = await R.find("heartbeat", "monitor_id = ? AND time >= ? AND memory IS NOT NULL ORDER BY time ASC", [monitorId, threeHoursAgo]);
    
    // Merge database history and current metric point
    const points = beats.map(b => ({
        time: dayjs(b.time).valueOf(),
        memory: parseFloat(b.memory),
        disk: parseFloat(b.disk)
    }));
    
    points.push({
        time: Date.now(),
        memory: currentMetrics.memory,
        disk: currentMetrics.disk
    });

    // Critical depletion safeguard: if usage is already >= 95%, alert immediately
    if (currentMetrics.memory >= 95.0) {
        return {
            slope: 0,
            minutesToExhaustion: 0,
            warning: true,
            message: `Memory exhaustion detected. Current usage is ${currentMetrics.memory.toFixed(1)}%. Server is out of memory!`
        };
    }
    if (currentMetrics.disk >= 95.0) {
        return {
            slope: 0,
            minutesToExhaustion: 0,
            warning: true,
            message: `Disk exhaustion detected. Current usage is ${currentMetrics.disk.toFixed(1)}%. Server is out of disk space!`
        };
    }

    if (points.length < 3) {
        return null;
    }

    const firstTime = points[0].time;
    // Calculate regression for memory and disk
    const analyze = (key) => {
        const n = points.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        
        for (let i = 0; i < n; i++) {
            const x = (points[i].time - firstTime) / 60000; // time in minutes since start
            const y = points[i][key];
            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumXX += x * x;
        }

        const denominator = n * sumXX - sumX * sumX;
        if (denominator === 0) return { slope: 0, warning: false };

        const slope = (n * sumXY - sumX * sumY) / denominator; // Rate of change in % per minute
        const currentVal = points[points.length - 1][key];
        
        // If slope is positive, calculate projection to 100%
        if (slope > 0.01) { // minimum threshold of rise
            const minutesToExhaustion = (100 - currentVal) / slope;
            if (minutesToExhaustion > 0 && minutesToExhaustion <= 60) {
                return {
                    slope,
                    minutesToExhaustion: Math.round(minutesToExhaustion),
                    warning: true,
                    message: `${key === "memory" ? "Memory leak" : "Disk exhaustion"} detected. Server will run out of ${key} in approximately ${Math.round(minutesToExhaustion)} minutes.`
                };
            }
        }
        return { slope, warning: false };
    };

    const memAnalysis = analyze("memory");
    const diskAnalysis = analyze("disk");

    if (memAnalysis.warning) return memAnalysis;
    if (diskAnalysis.warning) return diskAnalysis;

    return null;
}

/**
 * Phase 2: Dynamic Thresholding (Rolling Z-Score)
 * @param {number} monitorId 
 * @param {object} currentMetrics 
 * @returns {Promise<object|null>}
 */
async function checkAnomalies(monitorId, currentMetrics) {
    const oneDayAgo = dayjs().subtract(24, "hour").toISOString();
    const beats = await R.find("heartbeat", "monitor_id = ? AND time >= ? AND cpu IS NOT NULL ORDER BY time ASC", [monitorId, oneDayAgo]);

    if (beats.length < 15) {
        return null; // Need baseline data
    }

    const cpuHistoryList = beats.map(b => parseFloat(b.cpu)).filter(v => !isNaN(v));
    const latencyHistoryList = beats.map(b => parseFloat(b.network_latency)).filter(v => !isNaN(v));

    const calculateZScore = (current, history, minStdDev, minDiff) => {
        const n = history.length;
        const mean = history.reduce((a, b) => a + b, 0) / n;
        const variance = history.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
        const stdDev = Math.max(minStdDev, Math.sqrt(variance));
        const z = (current - mean) / stdDev;
        const diff = current - mean;
        
        if (z > 3.0 && diff > minDiff) {
            return { zScore: z, mean, stdDev, val: current };
        }
        return null;
    };

    // Roll dynamic anomalies (CPU spike or Latency spike)
    const cpuAnomaly = calculateZScore(currentMetrics.cpu, cpuHistoryList, 2.0, 15.0); // min 15% increase
    const latencyAnomaly = calculateZScore(currentMetrics.network_latency, latencyHistoryList, 10.0, 100.0); // min 100ms increase

    if (cpuAnomaly) {
        return {
            metric: "CPU",
            message: `CPU utilization is anomalously high (value: ${cpuAnomaly.val.toFixed(1)}%, baseline: ${cpuAnomaly.mean.toFixed(1)}%, Z-score: ${cpuAnomaly.zScore.toFixed(1)}).`,
            details: cpuAnomaly
        };
    }

    if (latencyAnomaly) {
        return {
            metric: "Network Latency",
            message: `Network latency is abnormally high (value: ${latencyAnomaly.val.toFixed(1)}ms, baseline: ${latencyAnomaly.mean.toFixed(1)}ms, Z-score: ${latencyAnomaly.zScore.toFixed(1)}).`,
            details: latencyAnomaly
        };
    }

    return null;
}

/**
 * Grep specified log file for exceptions/errors in last 5 minutes
 * @param {string} logPath 
 * @returns {Promise<string>}
 */
async function parseLogs(logPath) {
    if (!logPath || !fs.existsSync(logPath)) {
        return "Log file path not found or inaccessible.";
    }

    try {
        const stats = fs.statSync(logPath);
        const size = stats.size;
        const maxBytesToRead = 50 * 1024; // 50KB limit
        const start = Math.max(0, size - maxBytesToRead);
        
        const fd = fs.openSync(logPath, "r");
        const buffer = Buffer.alloc(maxBytesToRead);
        const bytesRead = fs.readSync(fd, buffer, 0, maxBytesToRead, start);
        fs.closeSync(fd);

        const content = buffer.toString("utf8", 0, bytesRead);
        const lines = content.split("\n");
        
        // Find errors in last 100 lines of file
        const errorKeywords = ["exception", "error", "timeout", "500", "fatal", "fail"];
        const matchingLines = [];
        
        const scanStartIndex = Math.max(0, lines.length - 100);
        for (let i = scanStartIndex; i < lines.length; i++) {
            const line = lines[i].trim();
            const lowerLine = line.toLowerCase();
            if (errorKeywords.some(keyword => lowerLine.includes(keyword))) {
                matchingLines.push(line);
            }
        }

        if (matchingLines.length === 0) {
            return "No recent error patterns (Exception, Error, Timeout, 500) found in logs.";
        }

        // Return last 15 errors
        return matchingLines.slice(-15).join("\n");
    } catch (err) {
        return `Failed to parse logs: ${err.message}`;
    }
}

/**
 * Fetch last 5 git commits
 * @param {string} gitRepoPath 
 * @returns {Promise<string>}
 */
async function fetchGitCommits(gitRepoPath) {
    if (!gitRepoPath || !fs.existsSync(gitRepoPath)) {
        return "Git repository path not configured or directory does not exist.";
    }

    try {
        // Run git log inside repository path
        const output = await execPromise('git log -n 5 --pretty=format:"%h - %an: %s (%ar)"', gitRepoPath);
        return output || "No git logs found.";
    } catch (err) {
        return `Failed to retrieve Git history: ${err.message}`;
    }
}

/**
 * Ask Gemini to diagnose and mitigate the anomaly
 * @param {object} monitor 
 * @param {object} currentMetrics 
 * @param {string} alertMsg 
 * @param {string} logs 
 * @param {string} commits 
 * @returns {Promise<object>}
 */
async function runPredictiveDiagnosis(monitor, currentMetrics, alertMsg, logs, commits) {
    if (!ai) {
        return {
            issue: "Predictive System Alert",
            root_cause: "Gemini API key is not configured in .env, cannot perform AI Root Cause analysis.",
            suggested_mitigation: "Configure GEMINI_API_KEY in .env.",
            suggested_patch: null
        };
    }

    const prompt = `You are a Principal Site Reliability Engineer and AI Code assistant.
An automated statistical engine detected an operational threat or anomaly on a monitored service:

MONITOR / ALERT DETAILS:
- Monitor Name: ${monitor.name}
- Alert Reason: ${alertMsg}
- Current Metrics: CPU: ${currentMetrics.cpu}%, Memory: ${currentMetrics.memory}%, Disk: ${currentMetrics.disk}%, Latency: ${currentMetrics.network_latency}ms

RECENT ERROR LOGS GATHERED:
${logs}

RECENT DEPLOYED GIT COMMITS:
${commits}

Task:
Analyze the error logs, git history, and metrics to detect the root cause of this anomaly (e.g. check if a commit matches unclosed database connections, infinite loops, resource leaks, or external failures).
Provide the root cause description and generate a suggested mitigation action. If possible, write a git diff patch or code repair snippet that developers can copy-paste to fix it.

You must respond with a JSON object containing exactly these four fields:
1. "issue": A precise summary of the threat (max 10 words)
2. "root_cause": What specifically caused this anomaly based on logs/commits (max 20 words)
3. "suggested_mitigation": Step-by-step mitigation advice for the ops team (max 15 words)
4. "suggested_patch": Code fix diff or patch code block. If not applicable, set to null.

Ensure the response is valid JSON and contains only the JSON object. Do not include markdown formatting or backticks (such as \`\`\`json) around the JSON.`;

    let diagnosisText = null;
    let apiError = null;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });
        diagnosisText = response.text?.trim();
    } catch (error) {
        console.warn("AI Diagnosis with gemini-2.5-flash failed, attempting fallback to gemini-1.5-flash. Error:", error.message || error);
        apiError = error;

        try {
            const response = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });
            diagnosisText = response.text?.trim();
        } catch (fallbackError) {
            console.error("AI Diagnosis with fallback gemini-1.5-flash also failed. Error:", fallbackError.message || fallbackError);
            apiError = fallbackError;
        }
    }

    if (diagnosisText) {
        try {
            let cleanJson = diagnosisText;
            if (cleanJson.startsWith("```json")) {
                cleanJson = cleanJson.slice(7);
            }
            if (cleanJson.startsWith("```")) {
                cleanJson = cleanJson.slice(3);
            }
            if (cleanJson.endsWith("```")) {
                cleanJson = cleanJson.slice(0, -3);
            }
            cleanJson = cleanJson.trim();

            return JSON.parse(cleanJson);
        } catch (jsonError) {
            console.error("Failed to parse AI response as JSON:", diagnosisText, jsonError);
            return {
                issue: "Predictive System Alert",
                root_cause: `Raw Diagnosis: ${diagnosisText.substring(0, 100)}...`,
                suggested_mitigation: "Inspect raw system dashboard for full diagnostics.",
                suggested_patch: null
            };
        }
    } else {
        const errorDetail = apiError ? (apiError.message || String(apiError)) : "Unknown AI API error";
        return {
            issue: "Predictive System Alert",
            root_cause: `AI Diagnosis unavailable: ${errorDetail}`,
            suggested_mitigation: "Check logs and latest commits manually.",
            suggested_patch: null
        };
    }
}

module.exports = {
    retrieveLocalMetrics,
    retrieveExporterMetrics,
    checkExhaustion,
    checkAnomalies,
    parseLogs,
    fetchGitCommits,
    runPredictiveDiagnosis
};
