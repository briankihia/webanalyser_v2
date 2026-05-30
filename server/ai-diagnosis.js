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
        console.warn("AI Diagnosis with gemini-2.5-flash failed, attempting fallback to gemini-1.5-flash. Error:", error.message || error);
        apiError = error;

        // Fallback to gemini-1.5-flash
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

module.exports = {
    runAiDiagnosis
};
