const express = require("express");
const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { topic, style = "concise" } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: "Please enter a topic for study notes." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY") {
      return res.status(500).json({
        error: "Gemini API key is not configured in backend/.env."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: `
        Create well-structured student study notes in Markdown for the topic: "${topic}".
        Style: ${style}.
        Include key definitions, bullet points, examples, and a short summary.
      `
    });

    res.json({ notes: response.text });
  } catch (error) {
    console.error("Notes generation error:", error);
    res.status(500).json({ error: "Unable to generate study notes." });
  }
});

module.exports = router;
