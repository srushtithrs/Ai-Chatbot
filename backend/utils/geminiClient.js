const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite"
];

function getGeminiApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY") return null;
  return apiKey;
}

function getCandidateModels() {
  const configured = process.env.GEMINI_MODEL;
  return [...new Set([configured, ...FALLBACK_MODELS].filter(Boolean))];
}

function isRetryableError(err) {
  const status = err?.status;
  return (
    [404, 429, 500, 502, 503, 504].includes(status) ||
    /high demand|unavailable|not found/i.test(err?.message || "")
  );
}

/**
 * Generates content with @google/genai, falling back across available flash
 * models when a specific model hits transient demand spikes (503/429/404).
 */
async function generateWithGemini(contents) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });
  const models = getCandidateModels();

  let lastError;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({ model, contents });
      return { text: response.text || "", model };
    } catch (err) {
      lastError = err;
      if (!isRetryableError(err)) throw err;
    }
  }
  throw lastError;
}

module.exports = {
  getGeminiApiKey,
  generateWithGemini
};
