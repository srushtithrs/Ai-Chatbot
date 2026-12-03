const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { getMongoDb, getNextSequence } = require("../config/mongo");
const studentStore = require("../config/studentStore");
const authMiddleware = require("../middleware/authMiddleware");
const { getGeminiApiKey, generateWithGemini } = require("../utils/geminiClient");

const router = express.Router();

const MODE_INSTRUCTIONS = {
  learn: "Learn Mode: Explain concepts clearly with simple English, real-life analogies, and examples.",
  exam: "Exam Mode: Give exam-ready structured answers, key definitions, and follow up with 2 practice MCQs.",
  coding: "Coding Mode: Act as an AI Coding Mentor for C, C++, Java, Python, HTML, CSS, and JS. Explain line by line, debug issues, optimize code, and suggest exercises. NEVER translate programming code syntax.",
  research: "Research Mode: Organize information with clear headings, key takeaways, comparisons, and study references.",
  maths: "Maths Mode: Solve numerical problems step by step, clearly showing every formula and intermediate calculation. NEVER alter mathematical formulas.",
  language: "Language Mode: Help improve grammar, vocabulary, sentence structure, and pronunciation.",
  socratic: "Socratic Mode: Do not reveal the final answer right away; guide the student with a helpful hint and a probing question.",
  debate: "AI Debate Mode: Present balanced arguments for and against the topic and invite the student to defend their stance.",
  interview: "Interview Simulator: Ask a realistic technical interview question, evaluate the student's answer, and suggest improvements.",
  assignment: "Assignment Reviewer: Review the student's draft for clarity, accuracy, structure, and suggest concrete improvements.",
  "tech-terms": "English <-> Native Technical Learning Mode: Explain programming and CS concepts in simple native words while keeping standard English technical terms alongside their Kannada and Hindi equivalents."
};

const LANGUAGE_LABELS = {
  english: "English",
  kannada: "Kannada (ಕನ್ನಡ)",
  hindi: "Hindi (हिन्दी)"
};

const TECH_GLOSSARY = [
  { en: "Database", kn: "ದತ್ತಸಂಚಯ", hi: "डेटाबेस" },
  { en: "Algorithm", kn: "ಕ್ರಮಾವಳಿ", hi: "एल्गोरिदम" },
  { en: "Function", kn: "ಕಾರ್ಯ", hi: "फ़ंक्शन" },
  { en: "Loop", kn: "ಆವರ್ತನೆ", hi: "लूप" },
  { en: "Variable", kn: "ಚರ", hi: "चर" },
  { en: "Operating System", kn: "ಕಾರ್ಯಾಚರಣಾ ವ್ಯವಸ್ಥೆ", hi: "ऑपरेटिंग सिस्टम" }
];

// Runtime analytics state seeded with baseline figures + live session updates
const chatStats = {
  questionsAnswered: 1250,
  totalConversations: 184,
  positiveFeedback: 275,
  totalFeedback: 320,
  quizSessions: 320,
  responseTimes: [3.9, 4.4, 4.1, 4.3],
  categories: {
    Learn: 380,
    Coding: 290,
    Maths: 220,
    "Exam Prep": 175,
    "PDF & Research": 115,
    Language: 70
  },
  subjects: {
    "DBMS & SQL": 340,
    Python: 310,
    "Java & C": 240,
    Mathematics: 220,
    "English & Comm.": 140
  },
  weeklyUsage: [
    { day: "Mon", questions: 145 },
    { day: "Tue", questions: 178 },
    { day: "Wed", questions: 162 },
    { day: "Thu", questions: 210 },
    { day: "Fri", questions: 195 },
    { day: "Sat", questions: 204 },
    { day: "Sun", questions: 156 }
  ],
  learningProgress: [
    { week: "Week 1", mastery: 58 },
    { week: "Week 2", mastery: 66 },
    { week: "Week 3", mastery: 75 },
    { week: "Week 4", mastery: 84 }
  ]
};

function detectLanguage(text) {
  const sample = String(text || "");
  if (/[\u0C80-\u0CFF]/.test(sample)) return "kannada";
  if (/[\u0900-\u097F]/.test(sample)) return "hindi";
  if (/\b(andre|enu|hegide|yavudu|illi|nanna|kalike|avartane|dattasanchaya)\b/i.test(sample)) {
    return "kannada";
  }
  if (/\b(kya|kaise|samjhao|batao|kyunki|matlab|hota hai)\b/i.test(sample)) {
    return "hindi";
  }
  return "english";
}

function getOptionalStudentId(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    const decoded = jwt.verify(
      authHeader.split(" ")[1],
      process.env.JWT_SECRET || "edubot_dev_secret_change_me"
    );
    return decoded.student_id || null;
  } catch {
    return null;
  }
}

function mapModeToCategory(mode) {
  if (mode === "coding" || mode === "interview") return "Coding";
  if (mode === "maths") return "Maths";
  if (mode === "exam") return "Exam Prep";
  if (mode === "research" || mode === "assignment") return "PDF & Research";
  if (mode === "language") return "Language";
  return "Learn";
}

function findMatchingGlossary(text) {
  const lower = text.toLowerCase();
  return TECH_GLOSSARY.filter((item) => lower.includes(item.en.toLowerCase()));
}

function buildLocalizedSummary(cleanMsg, resolvedLang, subject, bilingual) {
  const lower = cleanMsg.toLowerCase();
  const isDbms = lower.includes("dbms") || lower.includes("database");
  const isLoop = lower.includes("loop") || cleanMsg.includes("ಲೂಪ್") || cleanMsg.includes("लूप");

  if (resolvedLang === "kannada") {
    const knText = isDbms
      ? `### ಕನ್ನಡ ವಿವರಣೆ (${subject})\n\n**DBMS ಎಂದರೆ Database Management System (ದತ್ತಸಂಚಯ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ).**\nಇದು ಡೇಟಾವನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಸಂಗ್ರಹಿಸಲು, ನಿರ್ವಹಿಸಲು ಮತ್ತು ಅಗತ್ಯವಿದ್ದಾಗ ಸುಲಭವಾಗಿ ಪಡೆಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.`
      : isLoop
        ? `### ಕನ್ನಡ ವಿವರಣೆ (Programming — Loop / ಆವರ್ತನೆ)\n\n**Loop (ಆವರ್ತನೆ)** ಎಂದರೆ ಒಂದೇ ಕೋಡ್ ಭಾಗವನ್ನು ನಿರ್ದಿಷ್ಟ ಶರತ್ತು ಪೂರೈಸುವವರೆಗೆ ಮತ್ತೆ ಮತ್ತೆ ಚಲಾಯಿಸುವ ರಚನೆ.\n\n\`\`\`java\nfor (int i = 1; i <= 5; i++) {\n  System.out.println(i);\n}\n\`\`\``
        : `### ಕನ್ನಡ ಶೈಕ್ಷಣಿಕ ಸಹಾಯ (${subject})\n\n**" ${cleanMsg} "** ಕುರಿತು ಸರಳ ವಿವರಣೆ:\n\n- **ಮೂಲ ಪರಿಕಲ್ಪನೆ:** ಮೊದಲು ವಿಷಯದ ಮುಖ್ಯ ವ್ಯಾಖ್ಯಾನವನ್ನು ಸರಳವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.\n- **ಪ್ರಾಯೋಗಿಕ ಉದಾಹರಣೆ:** ನಿಜ ಜೀವನದ ಅಥವಾ ಕೋಡಿಂಗ್ ಉದಾಹರಣೆಯೊಂದಿಗೆ ಹೋಲಿಸಿ ಅಭ್ಯಾಸ ಮಾಡಿ.\n- **ಪರೀಕ್ಷಾ ಸಲಹೆ:** ಕಲಿತ ನಂತರ Flashcards ಮತ್ತು Quiz ಮೂಲಕ ಮರುಪರಿಶೀಲಿಸಿ.`;

    return bilingual
      ? `${knText}\n\n---\n\n**English Summary:** "${cleanMsg}" — Start with the core definition, connect it to a clear example, and verify with quick practice questions.`
      : knText;
  }

  if (resolvedLang === "hindi") {
    const hiText = isDbms
      ? `### हिन्दी व्याख्या (${subject})\n\n**DBMS का अर्थ Database Management System (डेटाबेस मैनेजमेंट सिस्टम) है।**\nयह डेटा को व्यवस्थित रूप से स्टोर करने, मैनेज करने और जरूरत के अनुसार प्राप्त करने में मदद करता है।`
      : isLoop
        ? `### हिन्दी व्याख्या (Programming — Loop / लूप)\n\n**Loop (लूप)** का उपयोग किसी कोड ब्लॉक को तब तक दोहराने के लिए किया जाता है जब तक कोई शर्त (condition) सही रहती है।\n\n\`\`\`java\nfor (int i = 1; i <= 5; i++) {\n  System.out.println(i);\n}\n\`\`\``
        : `### हिन्दी अध्ययन सहायता (${subject})\n\n**" ${cleanMsg} "** का सरल विवरण:\n\n- **मुख्य विचार:** पहले मूल परिभाषा (definition) को सरल शब्दों में समझें।\n- **उदाहरण:** अवधारणा को वास्तविक उदाहरण या कोड के साथ जोड़कर देखें।\n- **रिवीजन टिप:** पढ़ने के बाद Quiz और Flashcards से अभ्यास करें।`;

    return bilingual
      ? `${hiText}\n\n---\n\n**English Summary:** "${cleanMsg}" — Focus on the fundamental definition first, trace a concrete example, and test yourself with a short quiz.`
      : hiText;
  }

  return null;
}

function buildFallbackReply({
  message,
  mode,
  level = "intermediate",
  resolvedLanguage,
  bilingual = false,
  subject,
  documentName,
  documentText,
  hasImage
}) {
  const cleanMsg = message.trim();
  const modeLabel = mode.charAt(0).toUpperCase() + mode.slice(1);
  const glossaryMatches = findMatchingGlossary(cleanMsg);
  const glossaryNote =
    glossaryMatches.length > 0
      ? `\n\n**Technical Terminology:**\n${glossaryMatches
        .map((g) => `- **${g.en}** → ಕನ್ನಡ: ${g.kn} | हिन्दी: ${g.hi}`)
        .join("\n")}`
      : "";

  const docSection = documentName
    ? `\n\n**Document Context (${documentName}):** Analyzed ${documentText ? `${documentText.slice(0, 140).replace(/\s+/g, " ")}...` : "uploaded file"
    }`
    : "";

  const imageSection = hasImage
    ? "\n\n**Image Question Detected:** Attached image received for OCR / diagram analysis."
    : "";

  const localized = buildLocalizedSummary(cleanMsg, resolvedLanguage, subject, bilingual);
  if (localized && mode !== "socratic") {
    return `${localized}${glossaryNote}${docSection}${imageSection}\n\n> *Preview response: Add \`GEMINI_API_KEY\` in \`backend/.env\` for live Gemini AI answers in English, Kannada, and Hindi.*`;
  }

  if (mode === "socratic") {
    return `### Socratic Hint (${subject || "General"} • ${level} — ${LANGUAGE_LABELS[resolvedLanguage] || "English"})\n\nInstead of giving away the full answer to **"${cleanMsg}"**, start with these two guiding questions:\n\n1. What are the core definitions or given values in this problem?\n2. If you break it into one smaller step, what pattern do you notice?\n\nReply with your first guess and I will guide you to the solution!${glossaryNote}${docSection}${imageSection}\n\n> *Preview response: Add \`GEMINI_API_KEY\` in \`backend/.env\` for live Gemini AI tutoring.*`;
  }

  if (mode === "coding") {
    return `### AI Coding Mentor (${subject || "Programming"} • ${level})\n\n**Topic:** ${cleanMsg}\n\n1. **Understand the logic:** Break the problem into input, processing, and output.\n2. **Watch edge cases:** Check empty inputs, boundary indices, and loop termination.\n3. **Sample Pattern (Python):**\n\`\`\`python\ndef solve(items):\n    return [x for x in items]\n\`\`\`\n4. **Optimization & Practice:** Aim for O(n) single-pass traversal where possible.${glossaryNote}${docSection}${imageSection}\n\n> *Preview response: Add \`GEMINI_API_KEY\` in \`backend/.env\` for live Gemini AI code generation & debugging.*`;
  }

  if (mode === "maths") {
    return `### Maths Solver (${subject || "Mathematics"} • ${level})\n\n**Problem:** ${cleanMsg}\n\n- **Step 1:** Identify the known quantities and target expression.\n- **Step 2:** Select the matching rule (power rule, quadratic formula, or matrix determinant).\n- **Step 3:** Simplify carefully and verify units/signs.${glossaryNote}${docSection}${imageSection}\n\n> *Preview response: Add \`GEMINI_API_KEY\` in \`backend/.env\` for live step-by-step Gemini AI calculations.*`;
  }

  return `### ${modeLabel} Mode (${subject || "Academic Companion"} • ${level})\n\nHere is a structured study breakdown for **"${cleanMsg}"**:\n\n- **Core Idea:** Focus on the fundamental definition first before memorizing details.\n- **Example:** Connect the concept to a practical program, equation, or real-life case.\n- **Revision Tip:** Follow up by generating 5 flashcards or a quick quiz to lock it in.${glossaryNote}${docSection}${imageSection}\n\n> *Preview response: Add your \`GEMINI_API_KEY\` in \`backend/.env\` for live Gemini AI answers in English, Kannada, or Hindi.*`;
}

async function persistConversation({ studentId, sessionId, question, reply }) {
  if (!studentId) return sessionId || null;
  try {
    let activeSessionId = sessionId ? Number(sessionId) : null;
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      if (!activeSessionId) {
        activeSessionId = await getNextSequence(db, "session_id");
        await db.collection("chat_sessions").insertOne({
          session_id: activeSessionId,
          student_id: Number(studentId),
          title: question.slice(0, 120),
          created_at: new Date()
        });
        chatStats.totalConversations += 1;
      }
      const userMsgId = await getNextSequence(db, "message_id");
      const botMsgId = await getNextSequence(db, "message_id");
      const now = new Date();
      await db.collection("chat_messages").insertMany([
        { message_id: userMsgId, session_id: activeSessionId, role: "user", content: question, created_at: now },
        { message_id: botMsgId, session_id: activeSessionId, role: "assistant", content: reply, created_at: now }
      ]);
      return activeSessionId;
    }

    if (!activeSessionId) {
      const title = question.slice(0, 120);
      const [res] = await pool.query(
        "INSERT INTO chat_sessions (student_id, title) VALUES (?, ?)",
        [studentId, title]
      );
      activeSessionId = res.insertId;
      chatStats.totalConversations += 1;
    }
    await pool.query(
      "INSERT INTO chat_messages (session_id, role, content) VALUES (?, 'user', ?), (?, 'assistant', ?)",
      [activeSessionId, question, activeSessionId, reply]
    );
    return activeSessionId;
  } catch (err) {
    console.error("Chat DB save warning:", err.message);
    return sessionId || null;
  }
}

router.post("/", async (req, res) => {
  const startedAt = Date.now();
  try {
    const {
      message,
      mode = "learn",
      level = "intermediate",
      language = "auto",
      bilingual = false,
      subject = "DBMS & SQL",
      sessionId = null,
      documentText = "",
      documentName = "",
      documentBase64 = "",
      documentMimeType = "",
      imageBase64 = "",
      imageMimeType = ""
    } = req.body;

    const hasAttachment = Boolean(
      (documentText && documentText.trim()) || documentBase64 || imageBase64
    );
    if ((!message || !message.trim()) && !hasAttachment) {
      return res.status(400).json({ error: "Please enter a question or upload a file." });
    }
    const effectiveMessage =
      (message && message.trim()) ||
      `Analyze and summarize the uploaded ${imageBase64 ? "image" : "document"}${documentName ? ` "${documentName}"` : ""} clearly for a student.`;

    const detectedLanguage = detectLanguage(effectiveMessage);
    const resolvedLanguage =
      language === "auto" ? detectedLanguage : LANGUAGE_LABELS[language] ? language : "english";

    const modeGuide = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.learn;
    const targetLanguageLabel = LANGUAGE_LABELS[resolvedLanguage] || "English";
    const studentId = getOptionalStudentId(req);

    chatStats.questionsAnswered += 1;
    const cat = mapModeToCategory(mode);
    chatStats.categories[cat] = (chatStats.categories[cat] || 0) + 1;
    if (chatStats.subjects[subject] !== undefined) {
      chatStats.subjects[subject] += 1;
    }
    chatStats.weeklyUsage[chatStats.weeklyUsage.length - 1].questions += 1;

    let reply = "";
    let source = "preview";
    let elapsedSec = 0.4;

    if (!getGeminiApiKey()) {
      reply = buildFallbackReply({
        message,
        mode,
        level,
        resolvedLanguage,
        bilingual,
        subject,
        documentName,
        documentText,
        hasImage: Boolean(imageBase64)
      });
    } else {
      const docPrompt = documentText
        ? `\nUploaded Study Document (${documentName || "Notes"}):\n"""\n${documentText.slice(0, 6000)}\n"""\nGround your answer in this document whenever relevant.\n`
        : "";

      const bilingualInstruction = bilingual
        ? `Provide a bilingual explanation: explain first in ${targetLanguageLabel} and also include a clear English summary section.`
        : `Respond clearly in ${targetLanguageLabel}.`;

      const promptText = `
You are EduBot AI, a multilingual AI Academic Companion supporting English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी), including mixed-language (Kannada+English, Hindi+English) student questions.
Subject focus: ${subject}.
Difficulty level: ${level}.
Mode instruction: ${modeGuide}
Language instruction: ${bilingualInstruction}
Important: Keep programming code blocks and mathematical formulas in standard syntax; never corrupt code or equations during localization. Include English technical terms alongside native meanings when helpful.
${docPrompt}
Student question: ${effectiveMessage}
      `.trim();

      const parts = [{ text: promptText }];
      if (documentBase64) {
        parts.push({
          inlineData: {
            data: documentBase64,
            mimeType: documentMimeType || "application/pdf"
          }
        });
      }
      if (imageBase64) {
        parts.push({
          inlineData: {
            data: imageBase64,
            mimeType: imageMimeType || "image/png"
          }
        });
      }
      const contents = parts.length > 1 ? parts : promptText;

      const result = await generateWithGemini(contents);

      reply = result.text;
      source = "gemini";
      elapsedSec = Number(((Date.now() - startedAt) / 1000).toFixed(1));
      chatStats.responseTimes.push(elapsedSec);
      if (chatStats.responseTimes.length > 20) chatStats.responseTimes.shift();
    }

    const savedSessionId = await persistConversation({
      studentId,
      sessionId,
      question: effectiveMessage,
      reply
    });

    return res.json({
      reply,
      source,
      mode,
      level,
      language: resolvedLanguage,
      detectedLanguage,
      bilingual,
      sessionId: savedSessionId,
      responseTimeSec: elapsedSec
    });
  } catch (error) {
    console.error("AI error (using preview fallback):", error);
    const detectedLanguage = detectLanguage(req.body?.message || "");
    const resolvedLanguage =
      req.body?.language === "auto" || !req.body?.language
        ? detectedLanguage
        : req.body.language;
    const fallbackReply = buildFallbackReply({
      message: req.body?.message || "your question",
      mode: req.body?.mode || "learn",
      level: req.body?.level || "intermediate",
      resolvedLanguage,
      bilingual: Boolean(req.body?.bilingual),
      subject: req.body?.subject || "DBMS & SQL",
      documentName: req.body?.documentName || "",
      documentText: req.body?.documentText || "",
      hasImage: Boolean(req.body?.imageBase64)
    });
    return res.json({
      reply: fallbackReply,
      detectedLanguage,
      language: resolvedLanguage,
      source: "preview-fallback"
    });
  }
});

router.post("/translate", async (req, res) => {
  const { text, targetLanguage = "english", documentBase64 = "", documentMimeType = "" } = req.body;

  if ((!text || !String(text).trim()) && !documentBase64) {
    return res.status(400).json({ error: "Please provide text or a document to translate." });
  }
  if (!LANGUAGE_LABELS[targetLanguage]) {
    return res.status(400).json({ error: "Target language must be english, kannada, or hindi." });
  }

  if (!getGeminiApiKey()) {
    const label = LANGUAGE_LABELS[targetLanguage];
    const clean = String(text || "").replace(/^> \*Preview response:.*$/gm, "").trim();
    const translatedPreview =
      targetLanguage === "kannada"
        ? `**ಕನ್ನಡ ಅನುವಾದ (${label}):**\n\nಈ ಉತ್ತರದ ಮುಖ್ಯ ಸಾರಾಂಶ:\n\n${clean}\n\n*(ಸಂಪೂರ್ಣ AI ಅನುವಾದಕ್ಕಾಗಿ \`backend/.env\` ನಲ್ಲಿ \`GEMINI_API_KEY\` ಸೇರಿಸಿ; ಕೋಡ್ ಮತ್ತು ಗಣಿತ ಸೂತ್ರಗಳನ್ನು ಹಾಗೆಯೇ ಉಳಿಸಲಾಗಿದೆ.)*`
        : targetLanguage === "hindi"
          ? `**हिन्दी अनुवाद (${label}):**\n\nइस उत्तर का मुख्य सारांश:\n\n${clean}\n\n*(पूर्ण AI अनुवाद के लिए \`backend/.env\` में \`GEMINI_API_KEY\` जोड़ें; कोड और गणित के सूत्र सुरक्षित रखे गए हैं।)*`
          : `**English Translation:**\n\n${clean}`;

    return res.json({
      translatedText: translatedPreview,
      targetLanguage,
      source: "preview"
    });
  }

  try {
    const instruction = `Translate the following educational content into ${LANGUAGE_LABELS[targetLanguage]}. Preserve all Markdown formatting, programming code blocks, and mathematical formulas unchanged:`;
    const contents = documentBase64
      ? [
        { text: `${instruction}\n\n${text || ""}` },
        {
          inlineData: {
            data: documentBase64,
            mimeType: documentMimeType || "application/pdf"
          }
        }
      ]
      : `${instruction}\n\n${text}`;

    const result = await generateWithGemini(contents);

    return res.json({
      translatedText: result.text,
      targetLanguage,
      model: result.model,
      source: "gemini"
    });
  } catch (error) {
    console.error("Translation error:", error);
    return res.status(500).json({ error: "Unable to translate response right now." });
  }
});

router.get("/sessions", authMiddleware, async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sessions = await db
        .collection("chat_sessions")
        .find({ student_id: Number(req.user.student_id) }, { projection: { _id: 0, session_id: 1, title: 1, created_at: 1 } })
        .sort({ created_at: -1 })
        .limit(20)
        .toArray();
      return res.json({ sessions });
    }

    const [sessions] = await pool.query(
      "SELECT session_id, title, created_at FROM chat_sessions WHERE student_id = ? ORDER BY created_at DESC LIMIT 20",
      [req.user.student_id]
    );
    res.json({ sessions });
  } catch (error) {
    console.error("Session list error:", error);
    res.status(500).json({ error: "Unable to load chat sessions." });
  }
});

router.get("/sessions/:id", authMiddleware, async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sid = Number(req.params.id);
      const owned = await db.collection("chat_sessions").findOne(
        { session_id: sid, student_id: Number(req.user.student_id) },
        { projection: { _id: 0, session_id: 1, title: 1 } }
      );
      if (!owned) {
        return res.status(404).json({ error: "Conversation not found." });
      }
      const msgs = await db
        .collection("chat_messages")
        .find({ session_id: sid }, { projection: { _id: 0, message_id: 1, role: 1, content: 1, created_at: 1 } })
        .sort({ message_id: 1 })
        .toArray();
      return res.json({
        session: owned,
        messages: msgs.map((m) => ({
          message_id: m.message_id,
          role: m.role,
          text: m.content,
          created_at: m.created_at
        }))
      });
    }

    const [owned] = await pool.query(
      "SELECT session_id, title FROM chat_sessions WHERE session_id = ? AND student_id = ?",
      [req.params.id, req.user.student_id]
    );
    if (owned.length === 0) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    const [messages] = await pool.query(
      "SELECT message_id, role, content AS text, created_at FROM chat_messages WHERE session_id = ? ORDER BY message_id ASC",
      [req.params.id]
    );
    res.json({ session: owned[0], messages });
  } catch (error) {
    console.error("Session messages error:", error);
    res.status(500).json({ error: "Unable to load messages." });
  }
});

router.delete("/sessions/:id", authMiddleware, async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sid = Number(req.params.id);
      const delRes = await db.collection("chat_sessions").deleteOne({
        session_id: sid,
        student_id: Number(req.user.student_id)
      });
      if (delRes.deletedCount > 0) {
        await db.collection("chat_messages").deleteMany({ session_id: sid });
      }
      return res.json({ deleted: true });
    }

    await pool.query(
      "DELETE FROM chat_sessions WHERE session_id = ? AND student_id = ?",
      [req.params.id, req.user.student_id]
    );
    res.json({ deleted: true });
  } catch (error) {
    console.error("Session delete error:", error);
    res.status(500).json({ error: "Unable to delete conversation." });
  }
});

router.post("/feedback", (req, res) => {
  const { positive } = req.body;
  chatStats.totalFeedback += 1;
  if (positive) {
    chatStats.positiveFeedback += 1;
  }
  const positivePct = Math.round(
    (chatStats.positiveFeedback / chatStats.totalFeedback) * 100
  );
  res.json({ positiveFeedbackPct: positivePct });
});

router.get("/analytics", (req, res) => {
  const avgResponseTimeSec = Number(
    (
      chatStats.responseTimes.reduce((a, b) => a + b, 0) /
      chatStats.responseTimes.length
    ).toFixed(1)
  );
  const positiveFeedbackPct = Math.round(
    (chatStats.positiveFeedback / chatStats.totalFeedback) * 100
  );

  const sortedCategories = Object.entries(chatStats.categories).sort(
    (a, b) => b[1] - a[1]
  );
  const mostUsedMode = sortedCategories[0]?.[0] || "Learn";

  const questionsByCategory = sortedCategories.map(([category, count]) => ({
    category,
    count
  }));

  const subjectColors = ["#0ea5e9", "#6366f1", "#a855f7", "#22c55e", "#f59e0b"];
  const questionsBySubject = Object.entries(chatStats.subjects).map(
    ([subject, count], idx) => ({
      subject,
      count,
      color: subjectColors[idx % subjectColors.length]
    })
  );

  const studentSatisfaction = [
    { name: "Very Helpful", value: positiveFeedbackPct, color: "#22c55e" },
    { name: "Clear & Useful", value: Math.max(100 - positiveFeedbackPct - 4, 4), color: "#38bdf8" },
    { name: "Needs Follow-up", value: 4, color: "#f59e0b" }
  ];

  res.json({
    summary: {
      questionsAnswered: chatStats.questionsAnswered,
      totalConversations: chatStats.totalConversations,
      mostUsedMode,
      positiveFeedbackPct,
      quizSessions: chatStats.quizSessions,
      avgResponseTimeSec
    },
    questionsByCategory,
    questionsBySubject,
    usageOver7Days: chatStats.weeklyUsage,
    studentSatisfaction,
    learningProgress: chatStats.learningProgress
  });
});

module.exports = router;
