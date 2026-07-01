const http = require("http");
const os = require("os");
const fs = require("fs");
const { exec } = require("child_process");
const path = require("path");

// Parse command line arguments
const args = {};
process.argv.slice(2).forEach(arg => {
    if (arg.startsWith("--")) {
        const parts = arg.split("=");
        const name = parts[0].slice(2);
        const value = parts[1];
        args[name] = value;
    }
});

const PORT = parseInt(args.port || "9000");
const TOKEN = args.token || "";
const LOG_PATH = args.log || "";
const GIT_PATH = args.git || "";

console.log(`[SyncEngine Agent] Starting on port ${PORT}...`);
console.log(`[SyncEngine Agent] Configured Log Path: ${LOG_PATH || "None"}`);
console.log(`[SyncEngine Agent] Configured Git Path: ${GIT_PATH || "None"}`);

// CPU calculations
let lastCpuTicks = getCpuTicks();
let currentCpuUsage = 0.0;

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

// Calculate CPU ticks dynamically every 3 seconds in the background
setInterval(() => {
    const ticks = getCpuTicks();
    const idleDiff = ticks.idle - lastCpuTicks.idle;
    const totalDiff = ticks.total - lastCpuTicks.total;
    if (totalDiff > 0) {
        currentCpuUsage = (1 - idleDiff / totalDiff) * 100;
    }
    lastCpuTicks = ticks;
}, 3000);

function execPromise(cmd, cwd) {
    return new Promise(resolve => {
        exec(cmd, { cwd, timeout: 4000 }, (err, stdout, stderr) => {
            resolve((stdout || stderr || "").toString().trim());
        });
    });
}

// Native HTTP Server (No external dependencies like Express needed)
const server = http.createServer(async (req, res) => {
    // Enable CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "X-SyncEngine-Token, Content-Type");
    res.setHeader("Content-Type", "application/json");

    if (req.method === "OPTIONS") {
        res.writeHead(200);
        return res.end();
    }

    // Token authentication
    const requestToken = req.headers["x-syncengine-token"] || "";
    if (TOKEN && requestToken !== TOKEN) {
        res.writeHead(401);
        return res.end(JSON.stringify({ error: "Unauthorized. Invalid X-SyncEngine-Token." }));
    }

    // 1. Calculate Memory
    const freeMem = os.freemem();
    const totalMem = os.totalmem();
    const memoryUsage = totalMem > 0 ? ((totalMem - freeMem) / totalMem) * 100 : 0;

    // 2. Calculate Disk
    let diskUsage = 50.0;
    try {
        if (os.platform() === "win32") {
            const diskOut = await execPromise("powershell -NoProfile -Command \"Get-CimInstance Win32_LogicalDisk | Where-Object {$_.DeviceID -eq 'C:'} | Select-Object -Property Size, FreeSpace | ConvertTo-Json\"", __dirname);
            const data = JSON.parse(diskOut);
            if (data && data.Size) {
                diskUsage = ((data.Size - data.FreeSpace) / data.Size) * 100;
            }
        } else {
            const diskOut = await execPromise("df -k / | tail -1", __dirname);
            const match = diskOut.match(/(\d+)%/);
            if (match) diskUsage = parseFloat(match[1]);
        }
    } catch (_) {}

    // 3. Measure Network Latency
    const startTime = Date.now();
    await execPromise(os.platform() === "win32" ? "ping -n 1 127.0.0.1" : "ping -c 1 127.0.0.1", __dirname);
    const networkLatency = Date.now() - startTime;

    // 4. Parse Logs
    let logsContent = "";
    if (LOG_PATH && fs.existsSync(LOG_PATH)) {
        try {
            const stats = fs.statSync(LOG_PATH);
            const size = stats.size;
            const maxBytes = 50 * 1024;
            const fd = fs.openSync(LOG_PATH, "r");
            const buffer = Buffer.alloc(maxBytes);
            const bytesRead = fs.readSync(fd, buffer, 0, maxBytes, Math.max(0, size - maxBytes));
            fs.closeSync(fd);
            const text = buffer.toString("utf8", 0, bytesRead);
            const lines = text.split("\n");
            const errorKeywords = ["exception", "error", "timeout", "500", "fatal", "fail"];
            const matching = lines.filter(line => errorKeywords.some(keyword => line.toLowerCase().includes(keyword)));
            logsContent = matching.slice(-15).join("\n");
        } catch (e) {
            logsContent = `Failed to read log file: ${e.message}`;
        }
    } else {
        logsContent = LOG_PATH ? "Log file configured but not found on agent." : "No log file configured.";
    }

    // 5. Fetch Git Commits
    let gitCommits = "No Git repository configured.";
    if (GIT_PATH && fs.existsSync(GIT_PATH)) {
        try {
            gitCommits = await execPromise('git log -n 5 --pretty=format:"%h - %an: %s (%ar)"', GIT_PATH);
        } catch (e) {
            gitCommits = `Failed to get Git history: ${e.message}`;
        }
    }

    const payload = {
        metrics: {
            cpu: parseFloat(currentCpuUsage.toFixed(1)),
            memory: parseFloat(memoryUsage.toFixed(1)),
            disk: parseFloat(diskUsage.toFixed(1)),
            network_latency: networkLatency,
            response_time: networkLatency
        },
        logs: logsContent,
        git: {
            commits: gitCommits
        }
    };

    res.writeHead(200);
    res.end(JSON.stringify(payload));
});

server.listen(PORT, () => {
    console.log(`[SyncEngine Agent] Listening on port ${PORT}`);
});
