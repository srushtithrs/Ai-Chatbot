const express = require("express");
const { getGeminiApiKey, generateWithGemini } = require("../utils/geminiClient");
const router = express.Router();

const LANG_NAMES = {
  english: "English",
  kannada: "Kannada (ಕನ್ನಡ)",
  hindi: "Hindi (हिन्दी)"
};

function buildPreviewNotes(topic, style, language) {
  const clean = topic.trim();
  if (language === "kannada") {
    return `# ${clean} — ಅಧ್ಯಯನ ಟಿಪ್ಪಣಿಗಳು (${style})\n\n- **ಮುಖ್ಯ ಪರಿಕಲ್ಪನೆ:** ${clean} ಕುರಿತು ಮೂಲಭೂತ ವ್ಯಾಖ್ಯಾನ ಮತ್ತು ತತ್ವಗಳು.\n- **ಪ್ರಮುಖ ಅಂಶಗಳು:** ಪ್ರಾಯೋಗಿಕ ಉದಾಹರಣೆಗಳು ಮತ್ತು ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಿದ್ಧತೆ.\n- **ಸಾರಾಂಶ:** ಈ ವಿಷಯವನ್ನು Flashcards ಮತ್ತು Quiz ಮೂಲಕ ಪುನರಾವರ್ತಿಸಿ.\n\n> *Preview Notes: \`backend/.env\` ನಲ್ಲಿ \`GEMINI_API_KEY\` ಸೇರಿಸಿದರೆ ಸಂಪೂರ್ಣ AI ಟಿಪ್ಪಣಿಗಳು ದೊರೆಯುತ್ತವೆ.*`;
  }
  if (language === "hindi") {
    return `# ${clean} — अध्ययन नोट्स (${style})\n\n- **मुख्य परिभाषा:** ${clean} की बुनियादी अवधारणा और प्रमुख सिद्धांत।\n- **मुख्य बिंदु:** परीक्षा में पूछे जाने वाले उदाहरण और महत्वपूर्ण प्रश्न।\n- **सारांश:** बेहतर याद रखने के लिए Quiz और Flashcards से अभ्यास करें।\n\n> *Preview Notes: पूर्ण AI नोट्स के लिए \`backend/.env\` में \`GEMINI_API_KEY\` जोड़ें।*`;
  }
  return `# ${clean} — Study Notes (${style})\n\n- **Core Definition:** Fundamental principles and purpose of ${clean}.\n- **Key Concepts:** Step-by-step workflow, practical examples, and common pitfalls.\n- **Quick Summary:** Pair these notes with 5 MCQs in Quiz Generator for active recall.\n\n> *Preview Notes: Add \`GEMINI_API_KEY\` in \`backend/.env\` for full AI-generated notes.*`;
}

router.post("/generate", async (req, res) => {
  const { topic, style = "concise", language = "english" } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Please enter a topic for study notes." });
  }

  const langLabel = LANG_NAMES[language] || "English";
  if (!getGeminiApiKey()) {
    return res.json({
      notes: buildPreviewNotes(topic, style, language),
      language,
      source: "preview"
    });
  }

  try {
    const result = await generateWithGemini(`
      Create well-structured student study notes in Markdown for the topic: "${topic}".
      Style: ${style}.
      Language: Write explanations in ${langLabel} while keeping technical terms, formulas, and code syntax accurate.
      Include key definitions, bullet points, examples, and a short summary.
    `);

    return res.json({
      notes: result.text,
      language,
      model: result.model,
      source: "gemini"
    });
  } catch (error) {
    console.error("Notes generation error:", error);
    return res.status(500).json({ error: "Unable to generate study notes." });
  }
});

module.exports = router;
