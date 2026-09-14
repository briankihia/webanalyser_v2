const { checkLogin } = require("../util-server");
const { R } = require("redbean-node");
const { log } = require("../../src/util");
const { runAiChat, runAiRunbook } = require("../ai-diagnosis");
const Database = require("../database");

/**
 * Handlers for the AI root-cause chat
 * @param {Socket} socket Socket.io instance
 * @returns {void}
 */
module.exports.aiChatSocketHandler = (socket) => {
    socket.on("askAiChat", async (monitorID, messages, callback) => {
        try {
            checkLogin(socket);

            log.debug("ai-chat", `Ask AI Chat: monitor ${monitorID} Tenant ID: ${socket.tenantID}`);

            if (!Array.isArray(messages) || messages.length === 0) {
                throw new Error("No question provided.");
            }

            // Load the monitor (ownership-checked against the logged-in tenant).
            const monitor = await R.findOne("monitor", " id = ? AND tenant_id = ? ", [
                monitorID,
                socket.tenantID,
            ]);

            if (!monitor) {
                throw new Error("Monitor not found.");
            }

            // Pull recent heartbeat history to ground the answer.
            const heartbeats = await R.getAll(
                "SELECT status, time, msg, ping, important FROM heartbeat WHERE monitor_id = ? ORDER BY time DESC LIMIT 100",
                [monitorID]
            );

            // Incident memory: aggregate all-time DOWN events by weekday + hour (UTC) for pattern recognition.
            let patterns = [];
            try {
                const isSqlite = Database.dbConfig?.type === "sqlite";
                const patternQuery = isSqlite
                    ? `SELECT strftime('%w', time) AS dow, strftime('%H', time) AS hour, COUNT(*) AS downs
                       FROM heartbeat WHERE monitor_id = ? AND status = 0
                       GROUP BY dow, hour ORDER BY downs DESC LIMIT 10`
                    : `SELECT DATE_FORMAT(time, '%w') AS dow, DATE_FORMAT(time, '%H') AS hour, COUNT(*) AS downs
                       FROM heartbeat WHERE monitor_id = ? AND status = 0
                       GROUP BY dow, hour ORDER BY downs DESC LIMIT 10`;

                patterns = await R.getAll(patternQuery, [monitorID]);
            } catch (patternError) {
                log.warn("ai-chat", `Failed to query failure patterns for monitor ${monitorID}: ${patternError.message}`);
            }

            // Topology / blast radius: upstream parent + downstream dependencies (ownership-checked).
            const children = await R.find("monitor", " parent = ? AND tenant_id = ? ", [
                monitorID,
                socket.tenantID,
            ]);
            const parent = monitor.parent
                ? await R.findOne("monitor", " id = ? AND tenant_id = ? ", [monitor.parent, socket.tenantID])
                : null;
            const topology = {
                parent: parent ? parent.name : null,
                children: children.map((c) => c.name),
            };

            const reply = await runAiChat(monitor, heartbeats, messages, patterns, topology);

            callback({
                ok: true,
                reply,
            });
        } catch (e) {
            callback({
                ok: false,
                msg: e.message,
            });
        }
    });

    socket.on("generateRunbook", async (monitorID, callback) => {
        try {
            checkLogin(socket);

            log.debug("ai-chat", `Generate Runbook: monitor ${monitorID} Tenant ID: ${socket.tenantID}`);

            const monitor = await R.findOne("monitor", " id = ? AND tenant_id = ? ", [
                monitorID,
                socket.tenantID,
            ]);

            if (!monitor) {
                throw new Error("Monitor not found.");
            }

            const heartbeats = await R.getAll(
                "SELECT status, time, msg, ping, important FROM heartbeat WHERE monitor_id = ? ORDER BY time DESC LIMIT 100",
                [monitorID]
            );

            const runbook = await runAiRunbook(monitor, heartbeats);

            callback({
                ok: true,
                runbook,
            });
        } catch (e) {
            callback({
                ok: false,
                msg: e.message,
            });
        }
    });
};
