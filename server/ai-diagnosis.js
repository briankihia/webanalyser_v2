const { GoogleGenAI } = require("@google/genai");
const R = require("redbean-node").R;

let ai = null;
if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

/**
 * Runs AI diagnosis on a monitor heartbeat failure
 * @param {object} monitor Monitor object
 * @param {object} bean Heartbeat bean
 * @returns {Promise<void>}
 */
async function runAiDiagnosis(monitor, bean) {
    if (!ai) {
        bean.msg = `${bean.msg} | AI Diagnosis: (API key is not configured in .env)`;
        return;
    }

    let previousOutages = [];
    try {
        previousOutages = await R.find("heartbeat", "monitor_id = ? AND status = 0 ORDER BY time DESC LIMIT 5", [monitor.id]);
    } catch (dbError) {
        console.error("Failed to query previous outages for AI diagnosis context:", dbError);
    }

    let outagesContext = "None";
    if (previousOutages && previousOutages.length > 0) {
        outagesContext = previousOutages.map(o => `- Time: ${o.time}, Message: ${o.msg}`).join("\n");
    }

    const prompt = `You are an expert system administration assistant. The following website monitor has gone DOWN.
Monitor Name: ${monitor.name}
Monitor Type: ${monitor.type}
URL/Host: ${monitor.url || monitor.hostname}
Interval: ${monitor.interval}s
Error Message: ${bean.msg}

Recent History of Previous Outages (Incident Memory):
${outagesContext}

Analyze the error and the history of outages to detect chronic operational loops, patterns across time (e.g. recurring Friday evening outages), or correlation with previous failures.
Provide a structured diagnosis.
You must respond with a JSON object containing exactly these four fields:
1. "root_cause": What specifically caused the monitor to fail (max 15 words)
2. "insights": Brief, helpful technical context or analysis of why this occurs. If you detect a chronic recurring operational pattern from the previous outages history, describe it clearly here (max 25 words)
3. "suggested_action": The exact steps the administrator should take to resolve it (max 15 words)
4. "runbook": An array of 3-5 short, actionable checklist strings for operations teams to resolve this specific incident (e.g., ["Verify DB connection", "Restart API gateway process", "Verify memory limits"]). Keep each step extremely brief and actionable.

Ensure the response is valid JSON and contains only the JSON object. Do not include markdown formatting or backticks around the JSON.`;

    let diagnosisText = null;
    let apiError = null;

    // Try gemini-2.5-flash first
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
        console.warn("AI Diagnosis with gemini-2.5-flash failed, attempting fallback to gemini-2.5-flash-lite. Error:", error.message || error);
        apiError = error;

        // Fallback to gemini-2.5-flash-lite
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-lite",
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });
            diagnosisText = response.text?.trim();
        } catch (fallbackError) {
            console.error("AI Diagnosis with fallback gemini-2.5-flash-lite also failed. Error:", fallbackError.message || fallbackError);
            apiError = fallbackError;
        }
    }

    if (diagnosisText) {
        try {
            // Strip any leading/trailing markdown code blocks if the model somehow returned them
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

            const parsed = JSON.parse(cleanJson);
            const rootCause = parsed.root_cause || "Not specified";
            const insights = parsed.insights || "No technical insights provided";
            const action = parsed.suggested_action || "Verify connection and configurations";
            const runbookArray = Array.isArray(parsed.runbook) ? parsed.runbook : ["Verify connection and configurations"];
            const runbookStr = runbookArray.join(";;");

            bean.msg = `${bean.msg} | 🔍 Root Cause: ${rootCause} | 💡 AI Insights: ${insights} | 🚀 Suggested Action: ${action} | 📋 Runbook: ${runbookStr}`;
        } catch (jsonError) {
            console.error("Failed to parse AI response as JSON. Raw response:", diagnosisText, "Error:", jsonError);
            // Fallback to plain-text formatting if JSON parse fails
            bean.msg = `${bean.msg} | AI Diagnosis: ${diagnosisText}`;
        }
    } else {
        // Provide clear feedback on the UI when the API fails
        const errorDetail = apiError ? (apiError.message || String(apiError)) : "Unknown API error";
        bean.msg = `${bean.msg} | AI Diagnosis: (Temporarily unavailable due to API error: ${errorDetail})`;
    }
}

/**
 * Strips this tool's own AI annotations from a heartbeat message, leaving only the raw error
 * from the monitored endpoint. Prevents the model from treating Sentinel's own metadata (e.g. an
 * old "AI Diagnosis: (API key is not configured)" note) as part of the monitored service's response.
 * @param {string} msg Raw heartbeat message
 * @returns {string} The message with appended AI annotations removed
 */
function cleanHeartbeatMsg(msg) {
    if (!msg) {
        return msg;
    }
    // Our diagnosis is appended as " | 🔍 Root Cause: ... | 💡 ... | 🚀 ..." or " | AI Diagnosis: ...".
    // Drop any pipe-separated segment that is one of those annotations.
    const annotationMarkers = ["🔍", "💡", "🚀", "📋", "AI Diagnosis:", "AI Insights:", "Root Cause:", "Suggested Action:", "Runbook:"];
    return msg
        .split(" | ")
        .filter((segment) => !annotationMarkers.some((marker) => segment.includes(marker)))
        .join(" | ")
        .trim();
}

/**
 * Builds a compact, human-readable context block from a monitor and its recent heartbeats.
 * @param {object} monitor Monitor object
 * @param {object[]} heartbeats Recent heartbeat rows (newest first), each with status, time, msg, ping, important
 * @param {object[]} patterns Failure-timing aggregates ({dow, hour, downs}) for pattern recognition
 * @param {{parent: (string|null), children: string[]}} topology Blast-radius context (parent + downstream dependency names)
 * @returns {string} Context text to feed the model
 */
function buildMonitorContext(monitor, heartbeats, patterns, topology) {
    const lines = [
        `Monitor Name: ${monitor.name}`,
        `Monitor Type: ${monitor.type}`,
        `URL/Host: ${monitor.url || monitor.hostname || "N/A"}`,
        `Check Interval: ${monitor.interval}s`,
    ];

    // Topology / blast radius: upstream parent and downstream dependencies.
    if (topology) {
        lines.push(`Upstream parent: ${topology.parent || "None"}`);
        const children = Array.isArray(topology.children) ? topology.children : [];
        lines.push(
            `Downstream dependencies (blast radius): ${children.length > 0 ? children.join(", ") : "None"}`
        );
    }

    if (!heartbeats || heartbeats.length === 0) {
        lines.push("Recent heartbeat history: (no data recorded yet)");
    } else {
        const downCount = heartbeats.filter((h) => h.status === 0).length;
        lines.push(`Recent heartbeats: ${heartbeats.length} total, ${downCount} DOWN.`);
        lines.push("History (most recent first):");

        // Limit to the most recent ~50 events to keep the prompt small.
        const statusLabel = { 0: "DOWN", 1: "UP", 2: "PENDING", 3: "MAINTENANCE" };
        for (const h of heartbeats.slice(0, 50)) {
            const label = statusLabel[h.status] ?? `STATUS_${h.status}`;
            const ping = (h.ping !== null && h.ping !== undefined) ? `${h.ping}ms` : "n/a";
            const cleaned = cleanHeartbeatMsg(h.msg);
            const msg = cleaned ? ` | ${cleaned}` : "";
            lines.push(`- [${h.time}] ${label} (ping: ${ping})${msg}`);
        }
    }

    // Failure timing patterns (incident memory) — optional aggregate over all DOWN events.
    if (patterns && patterns.length > 0) {
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const summary = patterns
            .map((p) => `${weekdays[Number(p.dow)] ?? "?"} ${p.hour}:00 (${p.downs}×)`)
            .join(", ");
        lines.push(`Failure timing patterns (all-time, UTC; most frequent first): ${summary}`);
    }

    return lines.join("\n");
}

/**
 * Calls Gemini with a single prompt, trying gemini-2.5-flash then falling back to gemini-1.5-flash.
 * @param {string} prompt The full prompt text
 * @param {string} label A short label used in log messages (e.g. "Chat", "Runbook")
 * @returns {Promise<string>} The model's trimmed text response
 */
async function generateWithFallback(prompt, label) {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text?.trim() || "(No response from AI.)";
    } catch (error) {
        console.warn(`AI ${label} with gemini-2.5-flash failed, attempting fallback to gemini-2.5-flash-lite. Error:`, error.message || error);
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-lite",
                contents: prompt,
            });
            return response.text?.trim() || "(No response from AI.)";
        } catch (fallbackError) {
            console.error(`AI ${label} with fallback gemini-2.5-flash-lite also failed. Error:`, fallbackError.message || fallbackError);
            throw new Error(`AI ${label.toLowerCase()} is temporarily unavailable: ${fallbackError.message || fallbackError}`);
        }
    }
}

// Shared guidance so the model interprets externally-observed errors correctly instead of
// assuming the monitoring tool itself is misconfigured.
const INTERPRETATION_GUIDE = `How to interpret the data: each heartbeat error is the response Sentinel observed when checking the monitored URL/host from the OUTSIDE — it reflects the monitored service, not this monitoring tool. Read HTTP status codes accordingly:
- 404: the URL or path does not exist — likely a misspelled URL, a wrong/removed path, or a moved resource. Suggest verifying the exact URL the user configured.
- 401/403: the monitored endpoint itself requires authentication — configure the monitor's credentials/headers for THAT endpoint.
- 5xx: the monitored server is erroring internally.
- Timeouts / connection errors / DNS errors: the host is unreachable, down, or the hostname is wrong.
Never claim this monitoring tool needs an API key. Ignore any internal Sentinel/.env/GEMINI metadata if present.`;

/**
 * Runs a grounded AI chat turn about a specific monitor, using its heartbeat history as context.
 * @param {object} monitor Monitor object
 * @param {object[]} heartbeats Recent heartbeat rows (newest first)
 * @param {Array<{role: string, content: string}>} messages Conversation so far (last item is the new user question)
 * @param {object[]} patterns Failure-timing aggregates ({dow, hour, downs}) for pattern recognition
 * @param {{parent: (string|null), children: string[]}} topology Blast-radius context (parent + downstream dependency names)
 * @returns {Promise<string>} The assistant's plain-text reply
 */
async function runAiChat(monitor, heartbeats, messages, patterns, topology) {
    if (!ai) {
        return "AI chat is unavailable: GEMINI_API_KEY is not configured in .env.";
    }

    const context = buildMonitorContext(monitor, heartbeats, patterns, topology);

    const transcript = (messages || [])
        .map((m) => `${m.role === "assistant" ? "Sentinel" : "User"}: ${m.content}`)
        .join("\n");

    const prompt = `You are Sentinel, an expert SRE assistant embedded in a monitoring tool.
Answer the user's question ONLY using the monitor data provided below. Be concise and concrete:
reference specific timestamps, error messages, and status changes from the data. When asked whether
something has happened before or about recurring trends, use the failure timing patterns. When asked
about blast radius, impact, or dependencies, use the upstream parent and downstream dependencies. If the
data does not contain enough information to answer, say so plainly instead of guessing.

${INTERPRETATION_GUIDE}

=== MONITOR DATA ===
${context}
=== END MONITOR DATA ===

Conversation:
${transcript}

Sentinel:`;

    return generateWithFallback(prompt, "Chat");
}

/**
 * Generates a step-by-step resolution runbook (markdown) for a monitor's most recent failure.
 * @param {object} monitor Monitor object
 * @param {object[]} heartbeats Recent heartbeat rows (newest first)
 * @returns {Promise<string>} A markdown runbook
 */
async function runAiRunbook(monitor, heartbeats) {
    if (!ai) {
        return "Runbook generation is unavailable: GEMINI_API_KEY is not configured in .env.";
    }

    const context = buildMonitorContext(monitor, heartbeats);

    const prompt = `You are Sentinel, an expert SRE assistant embedded in a monitoring tool.
Using ONLY the monitor data below, produce a concise resolution runbook for the most recent failure,
tailored to this monitor's type and the actual error messages observed. If the monitor has no failures
in the data, say there is nothing to resolve right now instead of inventing steps.

${INTERPRETATION_GUIDE}

Respond in GitHub-flavored markdown with exactly this structure:
- A one-line **Summary** of the likely problem.
- A numbered list of concrete resolution **Steps** a junior on-call engineer can follow without escalating.
- A final **Verify:** line describing how to confirm the issue is resolved.
Do not wrap the whole response in a code block.

=== MONITOR DATA ===
${context}
=== END MONITOR DATA ===`;

    return generateWithFallback(prompt, "Runbook");
}

module.exports = {
    runAiDiagnosis,
    runAiChat,
    runAiRunbook
};
