const { GoogleGenAI } = require("@google/genai");
const { checkLogin } = require("../util-server");
const R = require("redbean-node").R;

let ai = null;
if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

/**
 * Handlers for AI chat conversation
 * @param {Socket} socket Socket.io instance
 * @returns {void}
 */
module.exports.aiChatSocketHandler = (socket) => {
    socket.on("aiChatSendMessage", async (monitorID, messageList, callback) => {
        try {
            checkLogin(socket);

            if (!ai) {
                return callback({
                    ok: false,
                    msg: "Gemini API key is not configured in .env",
                });
            }

            if (!monitorID) {
                return callback({
                    ok: false,
                    msg: "Invalid Monitor ID",
                });
            }

            // Retrieve monitor configuration
            const monitor = await R.findOne("monitor", "id = ?", [monitorID]);
            if (!monitor) {
                return callback({
                    ok: false,
                    msg: "Monitor not found",
                });
            }

            // Retrieve last 10 heartbeats for context
            const heartbeats = await R.find("heartbeat", "monitor_id = ? ORDER BY time DESC LIMIT 10", [monitorID]);

            // Query blast radius dependency tree
            const children = await R.find("monitor", "parent = ?", [monitorID]);
            const parent = monitor.parent ? await R.findOne("monitor", "id = ?", [monitor.parent]) : null;

            // Build system instruction
            const systemInstruction = `You are Sentinel, an AI-powered operations center assistant.
You are helping the system administrator debug an incident on monitor "${monitor.name}" (${monitor.type}).
URL/Host: ${monitor.url || monitor.hostname}
Interval: ${monitor.interval}s

Active system topology context:
- Monitor Parent: ${parent ? parent.name : "None"}
- Monitor Children (Downstream dependencies / Blast Radius): ${children.length > 0 ? children.map(c => `"${c.name}"`).join(", ") : "None"}

Last 10 Heartbeat Event Logs:
${heartbeats.map(h => `- [${h.time}] Status: ${h.status === 1 ? 'UP' : h.status === 0 ? 'DOWN' : 'UNKNOWN'}, Message: ${h.msg}`).join('\n')}

Answer the user's questions contextually, precisely, and conversationally. Do not include greetings or conversational filler. Keep your response helpful and under 100 words. Highlight patterns or potential fixes based on the heartbeat list.`;

            // Format contents for Gemini multi-turn chat format
            const formattedContents = messageList.map(msg => ({
                role: msg.role === "user" ? "user" : "model",
                parts: [{ text: msg.content }]
            }));

            let responseText = null;
            let apiError = null;

            // Try gemini-2.5-flash first
            try {
                const response = await ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: formattedContents,
                    config: {
                        systemInstruction: systemInstruction
                    }
                });
                responseText = response.text?.trim();
            } catch (error) {
                console.warn("AI Chat with gemini-2.5-flash failed, attempting fallback to gemini-1.5-flash. Error:", error.message || error);
                apiError = error;

                // Fallback to gemini-1.5-flash
                try {
                    const response = await ai.models.generateContent({
                        model: "gemini-1.5-flash",
                        contents: formattedContents,
                        config: {
                            systemInstruction: systemInstruction
                        }
                    });
                    responseText = response.text?.trim();
                } catch (fallbackError) {
                    console.error("AI Chat with fallback gemini-1.5-flash also failed. Error:", fallbackError.message || fallbackError);
                    apiError = fallbackError;
                }
            }

            if (responseText) {
                callback({
                    ok: true,
                    content: responseText,
                });
            } else {
                callback({
                    ok: false,
                    msg: `API error: ${apiError ? (apiError.message || String(apiError)) : "Unknown error"}`,
                });
            }
        } catch (error) {
            console.error("AI Chat handler error:", error);
            callback({
                ok: false,
                msg: error.message,
            });
        }
    });
};
