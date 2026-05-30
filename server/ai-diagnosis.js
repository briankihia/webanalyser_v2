const { GoogleGenAI } = require("@google/genai");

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

    const prompt = `You are an expert system administration assistant. The following website monitor has gone DOWN.
Monitor Name: ${monitor.name}
Monitor Type: ${monitor.type}
URL/Host: ${monitor.url || monitor.hostname}
Interval: ${monitor.interval}s
Error Message: ${bean.msg}

Analyze the error and provide a 1-sentence diagnostic suggestion to help fix it. Do not include any greeting or conversational filler. Keep it under 25 words.`;

    let diagnosis = null;
    let apiError = null;

    // Try gemini-2.5-flash first
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        diagnosis = response.text?.trim();
    } catch (error) {
        console.warn("AI Diagnosis with gemini-2.5-flash failed, attempting fallback to gemini-1.5-flash. Error:", error.message || error);
        apiError = error;

        // Fallback to gemini-1.5-flash
        try {
            const response = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: prompt,
            });
            diagnosis = response.text?.trim();
        } catch (fallbackError) {
            console.error("AI Diagnosis with fallback gemini-1.5-flash also failed. Error:", fallbackError.message || fallbackError);
            apiError = fallbackError;
        }
    }

    if (diagnosis) {
        bean.msg = `${bean.msg} | AI Diagnosis: ${diagnosis}`;
    } else {
        // Provide clear feedback on the UI when the API fails
        const errorDetail = apiError ? (apiError.message || String(apiError)) : "Unknown API error";
        bean.msg = `${bean.msg} | AI Diagnosis: (Temporarily unavailable due to API error: ${errorDetail})`;
    }
}

module.exports = {
    runAiDiagnosis
};
