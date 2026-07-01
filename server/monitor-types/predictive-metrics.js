const { MonitorType } = require("./monitor-type");
const { UP, DOWN } = require("../../src/util");
const {
    retrieveLocalMetrics,
    retrieveExporterMetrics,
    checkExhaustion,
    checkAnomalies,
    parseLogs,
    fetchGitCommits,
    runPredictiveDiagnosis
} = require("../predictive-engine");

class PredictiveMetricsMonitorType extends MonitorType {
    name = "predictive-metrics";
    description = "Tracks system metrics (CPU, Memory, Disk, Latency) and makes predictive warnings and anomaly assessments with AI diagnosis.";
    allowCustomStatus = true;

    /**
     * Run the monitor check
     * @param {object} monitor 
     * @param {object} heartbeat 
     * @param {object} server 
     * @returns {Promise<void>}
     */
    async check(monitor, heartbeat, server) {
        try {
            let metrics;
            if (monitor.metrics_source === "exporter") {
                if (!monitor.metrics_url && !monitor.url) {
                    throw new Error("Exporter URL is required when Metrics Source is HTTP Exporter.");
                }
                metrics = await retrieveExporterMetrics(monitor.metrics_url || monitor.url, monitor.agent_token);
            } else {
                metrics = await retrieveLocalMetrics(monitor.id);
            }

            // Populate the heartbeat metrics columns
            heartbeat.cpu = metrics.cpu;
            heartbeat.memory = metrics.memory;
            heartbeat.disk = metrics.disk;
            heartbeat.network_latency = metrics.network_latency;
            heartbeat.ping = metrics.response_time; // Response time mapped to ping

            // Run predictive and anomaly checks
            const exhaustion = await checkExhaustion(monitor.id, metrics, monitor.interval);
            const anomaly = await checkAnomalies(monitor.id, metrics);

            if (exhaustion || anomaly) {
                const alertMsg = exhaustion ? exhaustion.message : anomaly.message;
                
                // Get logs and commits. In SaaS model (exporter mode), we extract them directly from the scraped metrics object.
                // In local mode, we parse them locally.
                let logs = "";
                let commits = "";
                if (monitor.metrics_source === "exporter") {
                    logs = metrics.logs || "No logs returned by Agent/SDK.";
                    commits = (metrics.git && metrics.git.commits) ? metrics.git.commits : "No git commits returned by Agent/SDK.";
                } else {
                    logs = await parseLogs(monitor.log_path);
                    commits = await fetchGitCommits(monitor.git_repo_path);
                }

                // Run AI RAG diagnosis
                const diagnosis = await runPredictiveDiagnosis(monitor, metrics, alertMsg, logs, commits);

                // package alert details as a JSON payload in msg so the UI can parse it
                heartbeat.status = DOWN;
                heartbeat.msg = JSON.stringify({
                    isPredictiveAlert: true,
                    alertType: exhaustion ? "exhaustion" : "anomaly",
                    alertMessage: alertMsg,
                    cpu: metrics.cpu,
                    memory: metrics.memory,
                    disk: metrics.disk,
                    network_latency: metrics.network_latency,
                    diagnosis: diagnosis
                });
            } else {
                // Healthy status
                heartbeat.status = UP;
                heartbeat.msg = JSON.stringify({
                    isPredictiveAlert: false,
                    alertMessage: "System operating within normal parameters.",
                    cpu: metrics.cpu,
                    memory: metrics.memory,
                    disk: metrics.disk,
                    network_latency: metrics.network_latency
                });
            }
        } catch (err) {
            heartbeat.status = DOWN;
            heartbeat.msg = `Telemetry Failure: ${err.message}`;
            throw err;
        }
    }
}

module.exports = {
    PredictiveMetricsMonitorType
};
