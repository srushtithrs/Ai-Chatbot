const express = require("express");
const router = express.Router();

const LANG_NAMES = {
  english: "English",
  kannada: "Kannada (ಕನ್ನಡ)",
  hindi: "Hindi (हिन्दी)"
};

router.post("/generate", async (req, res) => {
  try {
    const { topic, style = "concise", language = "english" } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: "Please enter a topic for study notes." });
    }

    const langLabel = LANG_NAMES[language] || "English";
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY") {
      const clean = topic.trim();
      const notes =
        language === "kannada"
          ? `# ${clean} — ಅಧ್ಯಯನ ಟಿಪ್ಪಣಿಗಳು (${style})\n\n- **ಮುಖ್ಯ ಪರಿಕಲ್ಪನೆ:** ${clean} ಕುರಿತು ಮೂಲಭೂತ ವ್ಯಾಖ್ಯಾನ ಮತ್ತು ತತ್ವಗಳು.\n- **ಪ್ರಮುಖ ಅಂಶಗಳು:** ಪ್ರಾಯೋಗಿಕ ಉದಾಹರಣೆಗಳು ಮತ್ತು ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಿದ್ಧತೆ.\n- **ಸಾರಾಂಶ:** ಈ ವಿಷಯವನ್ನು Flashcards ಮತ್ತು Quiz ಮೂಲಕ ಪುನರಾವರ್ತಿಸಿ.\n\n> *Preview Notes: \`backend/.env\` ನಲ್ಲಿ \`GEMINI_API_KEY\` ಸೇರಿಸಿದರೆ ಸಂಪೂರ್ಣ AI ಟಿಪ್ಪಣಿಗಳು ದೊರೆಯುತ್ತವೆ.*`
          : language === "hindi"
            ? `# ${clean} — अध्ययन नोट्स (${style})\n\n- **मुख्य परिभाषा:** ${clean} की बुनियादी अवधारणा और प्रमुख सिद्धांत।\n- **मुख्य बिंदु:** परीक्षा में पूछे जाने वाले उदाहरण और महत्वपूर्ण प्रश्न।\n- **सारांश:** बेहतर याद रखने के लिए Quiz और Flashcards से अभ्यास करें।\n\n> *Preview Notes: पूर्ण AI नोट्स के लिए \`backend/.env\` में \`GEMINI_API_KEY\` जोड़ें।*`
            : `# ${clean} — Study Notes (${style})\n\n- **Core Definition:** Fundamental principles and purpose of ${clean}.\n- **Key Concepts:** Step-by-step workflow, practical examples, and common pitfalls.\n- **Quick Summary:** Pair these notes with 5 MCQs in Quiz Generator for active recall.\n\n> *Preview Notes: Add \`GEMINI_API_KEY\` in \`backend/.env\` for full AI-generated notes.*`;

      return res.json({ notes, language, source: "preview" });
    }

    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: `
        Create well-structured student study notes in Markdown for the topic: "${topic}".
        Style: ${style}.
        Language: Write explanations in ${langLabel} while keeping technical terms, formulas, and code syntax accurate.
        Include key definitions, bullet points, examples, and a short summary.
      `
    });

    return res.json({ notes: response.text, language, source: "gemini" });
  } catch (error) {
    console.error("Notes generation error:", error);
    return res.status(500).json({ error: "Unable to generate study notes." });
  }
});

module.exports = router;
