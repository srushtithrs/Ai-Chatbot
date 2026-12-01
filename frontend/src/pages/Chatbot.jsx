import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BarChart3,
  BookA,
  Bookmark,
  Bot,
  Brain,
  CheckSquare,
  Eraser,
  FileUp,
  History,
  ImagePlus,
  Languages,
  Mic,
  MicOff,
  Plus,
  Search,
  Send,
  Sparkles,
  Timer,
  Trash2,
  X
} from "lucide-react";
import {
  deleteChatSession,
  getChatSessionMessages,
  getChatSessions,
  sendChatFeedback,
  sendMessage,
  translateText,
  updateLanguagePreference
} from "../services/api";
import {
  getSavedLanguage,
  getSpeechLang,
  LANGUAGE_OPTIONS,
  MULTILINGUAL_PROMPTS,
  saveLocalLanguage,
  TECH_GLOSSARY
} from "../data/languages";
import ChatMessage from "../components/ChatMessage";
import { readUploadedDocument, readUploadedImage } from "../utils/fileUpload";

const CHAT_MODES = [
  { id: "learn", label: "Learn Mode", desc: "Beginner to advanced tutoring" },
  { id: "exam", label: "Exam Mode", desc: "MCQs, mock tests & evaluation" },
  { id: "coding", label: "Coding Mode", desc: "C, C++, Java, Python, Web" },
  { id: "research", label: "Research Mode", desc: "Structured summaries & refs" },
  { id: "maths", label: "Maths Mode", desc: "Step-by-step numericals" },
  { id: "language", label: "Language Mode", desc: "Grammar, vocab & speaking" },
  { id: "tech-terms", label: "Tech Terms (EN↔KN/HI)", desc: "English terms + native meanings" },
  { id: "socratic", label: "Socratic Hints", desc: "Guides with hints first" },
  { id: "debate", label: "AI Debate", desc: "Practice arguments" },
  { id: "interview", label: "Interview Sim", desc: "Mock tech interviews" },
  { id: "assignment", label: "Assignment Review", desc: "Feedback on drafts" }
];

const SUGGESTED_BY_MODE = {
  learn: [
    "DBMS ಅಂದರೆ ಏನು?",
    "DBMS क्या है?",
    "Explain DBMS normalization with a real-life example"
  ],
  exam: [
    "Give 5 important DBMS questions with 2-mark answers",
    "Create 3 quick MCQs on Operating Systems deadlocks",
    "Summarize ACID properties for an exam"
  ],
  coding: [
    "ಜಾವಾದಲ್ಲಿ ಲೂಪ್ ಎಂದರೇನು?",
    "जावा में लूप क्या होता है?",
    "Write a Java program to find factorial using recursion"
  ],
  research: [
    "Compare SQL vs NoSQL databases for a student project",
    "How does Retrieval-Augmented Generation (RAG) work?",
    "Organize key points on Cloud Computing models"
  ],
  maths: [
    "Solve differentiation of (3x^2 + 5x) step by step",
    "Find the roots of x^2 - 7x + 12 = 0",
    "Explain Bayes theorem with an example"
  ],
  language: [
    "Improve this sentence for an academic essay",
    "Give 5 common grammar mistakes students make",
    "Help me practice an internship introduction"
  ],
  "tech-terms": MULTILINGUAL_PROMPTS.slice(0, 4),
  socratic: [
    "Guide me step by step to solve binary search",
    "Give me a hint on how to normalize a 2NF table"
  ],
  debate: [
    "Let's debate: Should AI tutors replace homework?",
    "Debate open-source vs proprietary software"
  ],
  interview: [
    "Ask me a beginner Java & OOP interview question",
    "Mock interview on SQL Joins and indexing"
  ],
  assignment: [
    "Review my short paragraph on machine learning",
    "Check the structure of my DBMS mini-project abstract"
  ]
};

const SUBJECT_CONTEXT = {
  "DBMS & SQL": {
    progress: 78,
    weakSpot: "BCNF & Indexing",
    related: ["1NF, 2NF & 3NF", "SQL Inner vs Left Join", "ACID Transactions"],
    recommended: [
      "DBMS ಅಂದರೆ ಏನು?",
      "Explain Clustered vs Non-Clustered Index"
    ]
  },
  Python: {
    progress: 84,
    weakSpot: "Recursion & Generators",
    related: ["List Comprehensions", "Decorators", "Time Complexity"],
    recommended: [
      "Trace recursive Fibonacci step by step",
      "Explain `yield` vs `return` in Python"
    ]
  },
  "Java & C": {
    progress: 72,
    weakSpot: "Pointers & Multithreading",
    related: ["OOP Pillars", "C Pointers & Arrays", "Java Collections"],
    recommended: [
      "ಜಾವಾದಲ್ಲಿ ಲೂಪ್ ಎಂದರೇನು?",
      "जावा में लूप क्या होता है?"
    ]
  },
  Mathematics: {
    progress: 69,
    weakSpot: "Integration by Parts",
    related: ["Derivatives", "Matrices & Determinants", "Probability"],
    recommended: [
      "Solve integral of x * e^x step by step",
      "How to find the inverse of a 2x2 matrix"
    ]
  },
  "English & Comm.": {
    progress: 88,
    weakSpot: "Technical Essay Transitions",
    related: ["Active vs Passive Voice", "Interview Answers", "Vocabulary"],
    recommended: [
      "Help me write a clear project presentation intro",
      "Practice 5 formal academic transition phrases"
    ]
  }
};

const INITIAL_GREETING = {
  role: "assistant",
  text: "Hello! ನಮಸ್ಕಾರ! नमस्ते! I am **EduBot AI**, your Multilingual Academic Companion. Ask in **English**, **ಕನ್ನಡ (Kannada)**, **हिन्दी (Hindi)**, or mixed languages — or upload PDFs, images, or voice!"
};

function Chatbot() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode");

  const [mode, setMode] = useState(
    CHAT_MODES.some((m) => m.id === initialMode) ? initialMode : "learn"
  );
  const [level, setLevel] = useState("intermediate");
  const [language, setLanguage] = useState(getSavedLanguage);
  const [bilingual, setBilingual] = useState(false);
  const [subject, setSubject] = useState("DBMS & SQL");
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState(null);

  const [leftTab, setLeftTab] = useState("modes"); // "modes" | "history" | "docs" | "bookmarks" | "glossary"
  const [historyQuery, setHistoryQuery] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [statusHint, setStatusHint] = useState("");
  const [errorBanner, setErrorBanner] = useState("");
  const [examSecondsLeft, setExamSecondsLeft] = useState(null);

  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [dbSessions, setDbSessions] = useState([]);
  const [localSessions, setLocalSessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("edubot_chat_sessions") || "[]");
    } catch {
      return [];
    }
  });
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("edubot_bookmarks") || "[]");
    } catch {
      return [];
    }
  });
  const [documents, setDocuments] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [imageAttachment, setImageAttachment] = useState(null);

  const [dailyGoals, setDailyGoals] = useState([
    { id: 1, text: "Ask 3 concept doubts in Learn Mode", done: true },
    { id: 2, text: "Try 1 question in Kannada or Hindi", done: false },
    { id: 3, text: "Bookmark 1 key revision answer", done: false }
  ]);

  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("edubot_chat_sessions", JSON.stringify(localSessions.slice(0, 12)));
  }, [localSessions]);

  useEffect(() => {
    localStorage.setItem("edubot_bookmarks", JSON.stringify(bookmarks.slice(0, 20)));
  }, [bookmarks]);

  const refreshDbSessions = () => {
    if (!localStorage.getItem("edubot_token")) return;
    getChatSessions()
      .then((data) => setDbSessions(data.sessions || []))
      .catch(() => {});
  };

  useEffect(() => {
    refreshDbSessions();
  }, []);

  useEffect(() => {
    if (examSecondsLeft === null || examSecondsLeft <= 0) return undefined;
    const timerId = setTimeout(() => {
      setExamSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearTimeout(timerId);
  }, [examSecondsLeft]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    saveLocalLanguage(nextLang);
    if (localStorage.getItem("edubot_token")) {
      updateLanguagePreference(nextLang).catch(() => {});
    }
    setStatusHint(`Language set to ${LANGUAGE_OPTIONS.find((l) => l.id === nextLang)?.label || nextLang}.`);
  };

  const saveLocalSession = (updatedMessages) => {
    const userMsgs = updatedMessages.filter((m) => m.role === "user");
    if (userMsgs.length === 0) return;
    const title = userMsgs[0].text.slice(0, 42);
    setLocalSessions((prev) => {
      const filtered = prev.filter((s) => s.title !== title);
      return [
        { id: Date.now(), title, mode, subject, messages: updatedMessages },
        ...filtered
      ].slice(0, 10);
    });
  };

  const handleNewChat = () => {
    setMessages([INITIAL_GREETING]);
    setActiveSessionId(null);
    setImageAttachment(null);
    setErrorBanner("");
    setStatusHint("Started a new conversation.");
  };

  const handleClearConversation = () => {
    setMessages([INITIAL_GREETING]);
    setActiveSessionId(null);
    setStatusHint("Cleared current conversation.");
  };

  const handleSend = async (overrideText, baseMessages = messages, overrides = {}) => {
    const docToUse = overrides.docOverride ?? activeDoc;
    const imgToUse = overrides.imageOverride ?? imageAttachment;
    const typedText = (overrideText ?? message).trim();
    const question =
      typedText ||
      (imgToUse
        ? `Read and solve or explain the uploaded image "${imgToUse.name}" step by step.`
        : docToUse
          ? `Analyze and summarize the uploaded document "${docToUse.name}" with key concepts and practice questions.`
          : "");

    if (!question || loading) return;

    const contextPrefix =
      memoryEnabled && baseMessages.length > 1
        ? `Previous topic context: ${baseMessages
            .slice(-2)
            .map((m) => `${m.role}: ${m.text.slice(0, 120)}`)
            .join(" | ")}\n`
        : "";

    const userMessage = {
      role: "user",
      text: question,
      imagePreview: imgToUse?.previewUrl || null
    };

    const nextMessages = [...baseMessages, userMessage];
    setMessages(nextMessages);
    if (!overrideText) setMessage("");
    setLoading(true);
    setErrorBanner("");
    setStatusHint("");

    try {
      const data = await sendMessage({
        message: `${contextPrefix}${question}`,
        mode,
        level,
        language,
        bilingual,
        subject,
        sessionId: activeSessionId,
        documentText: docToUse?.content || "",
        documentName: docToUse?.name || "",
        documentBase64: docToUse?.fileBase64 || "",
        documentMimeType: docToUse?.fileMimeType || "",
        imageBase64: imgToUse?.base64 || "",
        imageMimeType: imgToUse?.mimeType || ""
      });

      if (data.sessionId) {
        setActiveSessionId(data.sessionId);
        refreshDbSessions();
      }

      const finalMessages = [
        ...nextMessages,
        {
          role: "assistant",
          text: data.reply,
          language: data.language || language,
          detectedLanguage: data.detectedLanguage
        }
      ];
      setMessages(finalMessages);
      saveLocalSession(finalMessages);
      setImageAttachment(null);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        "Unable to reach the EduBot AI backend on port 5001.";
      setErrorBanner(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `${msg} Please verify the backend server on port 5001 is running.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTranslateDocument = async () => {
    if (!activeDoc || loading) return;
    const targetLang = language === "auto" ? "kannada" : language;
    setLoading(true);
    setErrorBanner("");
    try {
      const data = await translateText(activeDoc.content.slice(0, 3500), targetLang, {
        documentBase64: activeDoc.fileBase64 || "",
        documentMimeType: activeDoc.fileMimeType || ""
      });
      setMessages((prev) => [
        ...prev,
        { role: "user", text: `Translate document "${activeDoc.name}" to ${targetLang}` },
        { role: "assistant", text: data.translatedText, language: targetLang }
      ]);
    } catch {
      setErrorBanner("Unable to translate uploaded document.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditUserMessage = (index, updatedText) => {
    const priorMessages = messages.slice(0, index);
    handleSend(updatedText, priorMessages);
  };

  const handleRegenerate = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser || loading) return;
    const withoutLastAssistant =
      messages[messages.length - 1]?.role === "assistant"
        ? messages.slice(0, -1)
        : messages;
    handleSend(lastUser.text, withoutLastAssistant);
  };

  const handleToggleBookmark = (text) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.text === text);
      if (exists) return prev.filter((b) => b.text !== text);
      return [{ id: Date.now(), subject, mode, text }, ...prev];
    });
  };

  const handleVoiceToggle = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorBanner("Voice input requires Chrome or Edge Web Speech API.");
      return;
    }

    if (voiceActive && recognitionRef.current) {
      recognitionRef.current.stop();
      setVoiceActive(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = getSpeechLang(language);
    recognition.interimResults = false;

    recognition.onstart = () => {
      setVoiceActive(true);
      setErrorBanner("");
      setStatusHint(`Listening (${recognition.lang})... speak your question.`);
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setErrorBanner("Could not capture voice audio. Check microphone permissions or language support.");
      setVoiceActive(false);
    };
    recognition.onend = () => {
      setVoiceActive(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErrorBanner("");
    try {
      if (file.type.startsWith("image/")) {
        const nextImage = await readUploadedImage(file);
        setImageAttachment(nextImage);
        const autoPrompt =
          message.trim() ||
          `Read and solve or explain the uploaded image "${nextImage.name}" step by step.`;
        if (message.trim()) setMessage("");
        await handleSend(autoPrompt, messages, { imageOverride: nextImage });
        return;
      }

      const doc = await readUploadedDocument(file);
      setDocuments((prev) => [doc, ...prev]);
      setActiveDoc(doc);
      setLeftTab("docs");
      const autoPrompt =
        message.trim() ||
        `Analyze and summarize the uploaded document "${doc.name}" with key points, important concepts, and 3 practice questions.`;
      if (message.trim()) setMessage("");
      await handleSend(autoPrompt, messages, { docOverride: doc });
    } catch (err) {
      setErrorBanner(err.message || "Unable to read uploaded document.");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErrorBanner("");
    try {
      const nextImage = await readUploadedImage(file);
      setImageAttachment(nextImage);
      const autoPrompt =
        message.trim() ||
        `Read and solve or explain the uploaded image "${nextImage.name}" step by step.`;
      if (message.trim()) setMessage("");
      await handleSend(autoPrompt, messages, { imageOverride: nextImage });
    } catch (err) {
      setErrorBanner(err.message || "Unable to read uploaded image.");
    }
  };

  const loadDbSession = async (sessionId) => {
    try {
      const data = await getChatSessionMessages(sessionId);
      setActiveSessionId(sessionId);
      setMessages([INITIAL_GREETING, ...(data.messages || [])]);
      setStatusHint(`Loaded saved conversation "${data.session.title}".`);
    } catch {
      setErrorBanner("Unable to load saved conversation from database.");
    }
  };

  const removeDbSession = async (sessionId) => {
    try {
      await deleteChatSession(sessionId);
      setDbSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
    } catch {
      setErrorBanner("Unable to delete saved conversation.");
    }
  };

  const filteredDbSessions = dbSessions.filter((s) =>
    s.title.toLowerCase().includes(historyQuery.trim().toLowerCase())
  );
  const filteredLocalSessions = localSessions.filter((s) =>
    s.title.toLowerCase().includes(historyQuery.trim().toLowerCase())
  );

  const subjectInfo = SUBJECT_CONTEXT[subject] || SUBJECT_CONTEXT["DBMS & SQL"];
  const suggestedQuestions = SUGGESTED_BY_MODE[mode] || SUGGESTED_BY_MODE.learn;
  const currentModeObj = CHAT_MODES.find((m) => m.id === mode) || CHAT_MODES[0];

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="companion-shell">
      {/* Left Workspace Sidebar */}
      <aside className="companion-left-panel card">
        <button type="button" className="btn-primary" onClick={handleNewChat}>
          <Plus size={17} />
          <span>New Chat</span>
        </button>

        <div className="companion-tabs">
          {[
            { id: "modes", label: "Modes", icon: Brain },
            { id: "history", label: "History", icon: History },
            { id: "docs", label: "PDFs", icon: FileUp },
            { id: "bookmarks", label: "Saved", icon: Bookmark },
            { id: "glossary", label: "Glossary", icon: BookA }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`companion-tab-btn ${leftTab === id ? "active" : ""}`}
              onClick={() => setLeftTab(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {leftTab === "modes" && (
          <div className="companion-scroll-list">
            <div className="sidebar-group-label" style={{ paddingLeft: 2 }}>
              AI Learning Modes
            </div>
            {CHAT_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`mode-list-btn ${mode === m.id ? "active" : ""}`}
                onClick={() => setMode(m.id)}
              >
                <strong>{m.label}</strong>
                <span>{m.desc}</span>
              </button>
            ))}
          </div>
        )}

        {leftTab === "history" && (
          <div className="companion-scroll-list">
            <div className="sidebar-group-label" style={{ paddingLeft: 2 }}>
              Search Conversations
            </div>
            <div className="menu-search-box" style={{ minWidth: 0, padding: "7px 10px" }}>
              <Search size={14} color="var(--text-muted)" />
              <input
                type="text"
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Search history..."
                style={{ fontSize: "0.8rem" }}
              />
            </div>

            {filteredDbSessions.length > 0 && (
              <>
                <div className="sidebar-group-label" style={{ paddingLeft: 2, marginTop: 4 }}>
                  Database History
                </div>
                {filteredDbSessions.map((s) => (
                  <div key={`db-${s.session_id}`} className="history-item-row">
                    <button
                      type="button"
                      className="history-load-btn"
                      onClick={() => loadDbSession(s.session_id)}
                    >
                      <strong>{s.title}</strong>
                      <span>Saved in DB</span>
                    </button>
                    <button
                      type="button"
                      className="msg-action-btn"
                      onClick={() => removeDbSession(s.session_id)}
                      aria-label="Delete saved session"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </>
            )}

            <div className="sidebar-group-label" style={{ paddingLeft: 2, marginTop: 4 }}>
              Recent Local Chats
            </div>
            {filteredLocalSessions.length === 0 ? (
              <p className="muted-text" style={{ fontSize: "0.8rem" }}>
                No matching conversations yet.
              </p>
            ) : (
              filteredLocalSessions.map((s) => (
                <div key={s.id} className="history-item-row">
                  <button
                    type="button"
                    className="history-load-btn"
                    onClick={() => {
                      setMessages(s.messages);
                      setMode(s.mode || "learn");
                      setSubject(s.subject || "DBMS & SQL");
                    }}
                  >
                    <strong>{s.title}</strong>
                    <span>{s.mode} • {s.subject}</span>
                  </button>
                  <button
                    type="button"
                    className="msg-action-btn"
                    onClick={() =>
                      setLocalSessions((prev) => prev.filter((item) => item.id !== s.id))
                    }
                    aria-label="Delete session"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {leftTab === "docs" && (
          <div className="companion-scroll-list">
            <div className="sidebar-group-label" style={{ paddingLeft: 2 }}>
              Uploaded Documents
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp size={15} />
              <span>Upload Notes / PDF</span>
            </button>
            {activeDoc && (
              <button
                type="button"
                className="btn-primary"
                onClick={handleTranslateDocument}
                disabled={loading}
              >
                <Languages size={15} />
                <span>Translate Active Doc</span>
              </button>
            )}
            {documents.length === 0 ? (
              <p className="muted-text" style={{ fontSize: "0.82rem" }}>
                Upload `.txt`, `.md`, `.csv`, or `.pdf` (max 5 MB) to summarize or translate.
              </p>
            ) : (
              documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  className={`mode-list-btn ${activeDoc?.id === doc.id ? "active" : ""}`}
                  onClick={() => setActiveDoc(doc)}
                >
                  <strong>{doc.name}</strong>
                  <span>{activeDoc?.id === doc.id ? "Active context" : "Click to activate"}</span>
                </button>
              ))
            )}
          </div>
        )}

        {leftTab === "bookmarks" && (
          <div className="companion-scroll-list">
            <div className="sidebar-group-label" style={{ paddingLeft: 2 }}>
              My Bookmarks
            </div>
            {bookmarks.length === 0 ? (
              <p className="muted-text" style={{ fontSize: "0.82rem" }}>
                Click Bookmark under any AI reply to save it for exam revision.
              </p>
            ) : (
              bookmarks.map((b) => (
                <div key={b.id} className="bookmark-card">
                  <span className="col-badge">{b.subject}</span>
                  <p>{b.text.slice(0, 110)}...</p>
                </div>
              ))
            )}
          </div>
        )}

        {leftTab === "glossary" && (
          <div className="companion-scroll-list">
            <div className="sidebar-group-label" style={{ paddingLeft: 2 }}>
              English ↔ ಕನ್ನಡ / हिन्दी
            </div>
            {TECH_GLOSSARY.map((item) => (
              <button
                key={item.en}
                type="button"
                className="mode-list-btn"
                onClick={() =>
                  handleSend(`Explain ${item.en} (${item.kn} / ${item.hi}) with an example`)
                }
              >
                <strong>{item.en}</strong>
                <span>ಕನ್ನಡ: {item.kn}</span>
                <span>हिन्दी: {item.hi}</span>
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* Main Chat Area */}
      <section className="companion-main-chat">
        <header className="chat-header companion-top-header">
          <div className="companion-header-title">
            <Bot size={28} color="var(--accent-primary)" />
            <div>
              <h2>EduBot AI Academic Companion</h2>
              <p>
                {currentModeObj.label} • {level} • {subject}
              </p>
            </div>
          </div>

          <div className="companion-header-controls">
            <label className="lang-select-wrap lang-selector-glow">
              <Languages size={15} color="var(--accent-primary)" />
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Tutor response language"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={`filter-pill ${bilingual ? "active" : ""}`}
              onClick={() => setBilingual((prev) => !prev)}
              title="Display answers in both English and native language"
            >
              Bilingual: {bilingual ? "On" : "Off"}
            </button>

            <label className="lang-select-wrap">
              <span>Level:</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                aria-label="Explanation level"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>

            <button
              type="button"
              className={`filter-pill ${memoryEnabled ? "active" : ""}`}
              onClick={() => setMemoryEnabled((prev) => !prev)}
            >
              Memory: {memoryEnabled ? "On" : "Off"}
            </button>

            {mode === "exam" && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  setExamSecondsLeft((s) => (s === null ? 300 : null))
                }
              >
                <Timer size={15} />
                <span>
                  {examSecondsLeft !== null ? formatTimer(examSecondsLeft) : "5m Timer"}
                </span>
              </button>
            )}

            <button
              type="button"
              className="btn-secondary"
              onClick={handleClearConversation}
              title="Clear conversation"
            >
              <Eraser size={15} />
              <span>Clear</span>
            </button>

            <Link to="/chatbot-analytics" className="btn-secondary">
              <BarChart3 size={16} />
              <span>Analytics</span>
            </Link>
          </div>
        </header>

        <div className="suggested-strip">
          <span className="col-badge">
            <Sparkles size={12} style={{ marginRight: 4 }} />
            Try:
          </span>
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              type="button"
              className="suggestion-chip"
              onClick={() => handleSend(q)}
            >
              {q}
            </button>
          ))}
        </div>

        {errorBanner && <div className="alert-error" style={{ marginTop: 0 }}>{errorBanner}</div>}

        {(activeDoc || imageAttachment || statusHint) && (
          <div className="attachment-status-bar">
            {activeDoc && (
              <span className="col-badge">
                Doc: {activeDoc.name}
                <button
                  type="button"
                  className="inline-clear-btn"
                  onClick={() => setActiveDoc(null)}
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {imageAttachment && (
              <span className="col-badge">
                Image: {imageAttachment.name}
                <button
                  type="button"
                  className="inline-clear-btn"
                  onClick={() => setImageAttachment(null)}
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {statusHint && (
              <span className="muted-text" style={{ margin: 0, fontSize: "0.82rem" }}>
                {statusHint}
              </span>
            )}
          </div>
        )}

        <div className="chat-messages">
          {messages.map((item, index) => {
            const isLastAssistant =
              item.role === "assistant" && index === messages.length - 1;
            const isBookmarked = bookmarks.some((b) => b.text === item.text);
            return (
              <ChatMessage
                key={index}
                role={item.role}
                text={item.text}
                language={item.language || language}
                detectedLanguage={item.detectedLanguage}
                imagePreview={item.imagePreview}
                bookmarked={isBookmarked}
                isLastAssistant={isLastAssistant}
                onBookmark={() => handleToggleBookmark(item.text)}
                onRegenerate={handleRegenerate}
                onFeedback={(positive) => sendChatFeedback(positive)}
                onEdit={
                  item.role === "user"
                    ? (updated) => handleEditUserMessage(index, updated)
                    : undefined
                }
              />
            );
          })}

          {loading && (
            <div className="typing-indicator" aria-live="polite">
              <Bot size={18} color="var(--accent-primary)" />
              <span>EduBot AI is thinking</span>
              <span className="typing-dots">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
        </div>

        <div className="chat-input">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.json,.pdf,.py,.java,.c,.cpp,.js,.jsx,.ts,.tsx,.html,.css,.sql,image/*"
            hidden
            onChange={handleDocumentUpload}
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />

          <button
            type="button"
            className="btn-secondary icon-only-btn"
            onClick={handleVoiceToggle}
            title="Voice input (English, Kannada, Hindi)"
          >
            {voiceActive ? <MicOff size={18} color="#ef4444" /> : <Mic size={18} />}
          </button>

          <button
            type="button"
            className="btn-secondary icon-only-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Upload PDF or text notes"
          >
            <FileUp size={18} />
          </button>

          <button
            type="button"
            className="btn-secondary icon-only-btn"
            onClick={() => imageInputRef.current?.click()}
            title="Upload question image"
          >
            <ImagePlus size={18} />
          </button>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            placeholder="Ask in English, ಕನ್ನಡ, हिन्दी, or mixed language..."
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || (!message.trim() && !activeDoc && !imageAttachment)}
          >
            <Send size={20} />
          </button>
        </div>
      </section>

      {/* Right Subject & Study Context Sidebar */}
      <aside className="companion-right-panel card">
        <div className="right-panel-block">
          <div className="sidebar-group-label" style={{ paddingLeft: 0 }}>
            Current Subject
          </div>
          <select
            className="subject-select"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            {Object.keys(SUBJECT_CONTEXT).map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        <div className="sidebar-goal-card">
          <div className="goal-top-row">
            <span className="goal-label">Subject Mastery</span>
            <span className="goal-value">{subjectInfo.progress}%</span>
          </div>
          <div className="goal-progress-track">
            <div
              className="goal-progress-fill"
              style={{ width: `${subjectInfo.progress}%` }}
            />
          </div>
          <span className="goal-subtext">
            Weak area to review: <strong>{subjectInfo.weakSpot}</strong>
          </span>
        </div>

        <div className="right-panel-block">
          <div className="sidebar-group-label" style={{ paddingLeft: 0 }}>
            Related Topics
          </div>
          <div className="related-topics-wrap">
            {subjectInfo.related.map((topic) => (
              <button
                key={topic}
                type="button"
                className="suggestion-chip"
                onClick={() => handleSend(`Explain ${topic} in ${subject}`)}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <div className="right-panel-block">
          <div className="sidebar-group-label" style={{ paddingLeft: 0 }}>
            Recommended Questions
          </div>
          <div className="companion-scroll-list">
            {subjectInfo.recommended.map((q) => (
              <button
                key={q}
                type="button"
                className="mode-list-btn"
                onClick={() => handleSend(q)}
              >
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="right-panel-block">
          <div className="sidebar-group-label" style={{ paddingLeft: 0 }}>
            Daily Study Goals
          </div>
          <div className="companion-scroll-list">
            {dailyGoals.map((g) => (
              <label key={g.id} className="goal-check-row">
                <input
                  type="checkbox"
                  checked={g.done}
                  onChange={() =>
                    setDailyGoals((prev) =>
                      prev.map((item) =>
                        item.id === g.id ? { ...item, done: !item.done } : item
                      )
                    )
                  }
                />
                <CheckSquare size={14} color={g.done ? "#22c55e" : "var(--text-muted)"} />
                <span className={g.done ? "task-done" : ""}>{g.text}</span>
              </label>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default Chatbot;
