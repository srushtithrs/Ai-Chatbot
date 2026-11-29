const express = require("express");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { message, mode = "simple" } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a question."
      });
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
        You are EduBot AI, a friendly academic tutor.
        Help students learn subjects, programming and mathematics.
        Use simple English and clear examples.
        Explain answers step by step.
        Learning mode: ${mode}.
        Student question: ${message}
      `
    });

    res.json({
      reply: response.text
    });
  } catch (error) {
    console.error("AI error:", error);
    res.status(500).json({
      error: "Unable to generate an answer. Please try again."
    });
  }
});

module.exports = router;
