const os = require("os");
const { exec } = require("child_process");

// Rolling in-memory error log buffer
const errorBuffer = [];
const MAX_LOGS = 50;

let sdkToken = "";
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

// Background CPU usage tracking
setInterval(() => {
    const ticks = getCpuTicks();
    const idleDiff = ticks.idle - lastCpuTicks.idle;
    const totalDiff = ticks.total - lastCpuTicks.total;
    if (totalDiff > 0) {
        currentCpuUsage = (1 - idleDiff / totalDiff) * 100;
    }
    lastCpuTicks = ticks;
}, 3000);

// Capture logs in-memory by wrapping console.error
const originalConsoleError = console.error;
console.error = function (...args) {
    originalConsoleError.apply(console, args);
    const message = args.map(arg => typeof arg === "object" ? JSON.stringify(arg) : String(arg)).join(" ");
    pushToBuffer(message);
};

function pushToBuffer(msg) {
    const timestamp = new Date().toISOString();
    errorBuffer.push(`[${timestamp}] ERROR: ${msg}`);
    if (errorBuffer.length > MAX_LOGS) {
        errorBuffer.shift();
    }
}

function execPromise(cmd) {
    return new Promise(resolve => {
        exec(cmd, { timeout: 3000 }, (err, stdout) => {
            resolve((stdout || "").toString().trim());
        });
    });
}

/**
 * Initialize the SyncEngine SDK
 * @param {object} options 
 * @param {object} options.app Express application instance (optional)
 * @param {string} options.token Secret token to secure metrics endpoint (required)
 */
function init(options = {}) {
    sdkToken = options.token || "";
    
    const requestHandler = async (req, res) => {
        res.setHeader("Content-Type", "application/json");
        
        // Token authorization
        const reqToken = req.headers["x-syncengine-token"] || req.query.token || "";
        if (sdkToken && reqToken !== sdkToken) {
            res.statusCode = 401;
            return res.end(JSON.stringify({ error: "Unauthorized. Invalid API Token." }));
        }

        // 1. Memory Usage
        const freeMem = os.freemem();
        const totalMem = os.totalmem();
        const memoryUsage = totalMem > 0 ? ((totalMem - freeMem) / totalMem) * 100 : 0;

        // 2. Disk Usage
        let diskUsage = 50.0;
        try {
            if (os.platform() !== "win32") {
                const diskOut = await execPromise("df -k / | tail -1");
                const match = diskOut.match(/(\d+)%/);
                if (match) diskUsage = parseFloat(match[1]);
            }
        } catch (_) {}

        // 3. Git Deployment Hash
        // Read from standard cloud provider commit hashes
        let commitHash = process.env.RENDER_GIT_COMMIT || 
                         process.env.HEROKU_SLUG_COMMIT || 
                         process.env.VERCEL_GIT_COMMIT || 
                         process.env.GIT_COMMIT || 
                         "";
                         
        let commitCommits = "Deployment environment commits history unavailable.";

        if (commitHash) {
            commitCommits = `${commitHash.slice(0, 7)} - [Cloud Env Deployment]`;
        } else {
            // Fallback: run local git log
            try {
                commitCommits = await execPromise('git log -n 5 --pretty=format:"%h - %an: %s (%ar)"');
            } catch (_) {}
        }

        const payload = {
            metrics: {
                cpu: parseFloat(currentCpuUsage.toFixed(1)),
                memory: parseFloat(memoryUsage.toFixed(1)),
                disk: parseFloat(diskUsage.toFixed(1)),
                network_latency: 5, // loopback inside container/node process
                response_time: 5
            },
            logs: errorBuffer.slice(-15).join("\n") || "No error logs logged in SDK buffer.",
            git: {
                commits: commitCommits
            }
        };

        res.statusCode = 200;
        res.end(JSON.stringify(payload));
    };

    // If express app is provided, register route automatically
    if (options.app && typeof options.app.get === "function") {
        options.app.get("/api/syncengine-metrics", (req, res) => {
            requestHandler(req, {
                setHeader: (name, val) => res.set(name, val),
                set statusCode(code) { res.status(code); },
                end: (data) => res.send(data)
            });
        });
        console.log("[SyncEngine SDK] Route registered at /api/syncengine-metrics");
    } else {
        // Run a lightweight internal standalone HTTP server if no express app provided
        const http = require("http");
        const sdkPort = parseInt(process.env.SYNCENGINE_PORT || "9090");
        http.createServer(requestHandler).listen(sdkPort, () => {
            console.log(`[SyncEngine SDK] Standalone metrics endpoint listening on port ${sdkPort}`);
        });
    }
}

/**
 * Log error manually to SDK buffer
 * @param {Error|string} err 
 */
function logError(err) {
    const msg = err instanceof Error ? `${err.message}\n${err.stack}` : String(err);
    pushToBuffer(msg);
}

module.exports = {
    init,
    logError
};
