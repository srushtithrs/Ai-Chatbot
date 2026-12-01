import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { sendMessage } from "../services/api";
import { getSavedLanguage, LANGUAGE_OPTIONS } from "../data/languages";
import { readUploadedDocument } from "../utils/fileUpload";
import { FileUp, Sparkles } from "lucide-react";

const TOOL_CONFIG = {
  pdf: {
    title: "PDF Assistant",
    subtitle: "Paste text or upload a .txt/.pdf summary prompt in English, Kannada, or Hindi.",
    placeholder: "Paste chapter text or ask a question about your PDF...",
    mode: "research",
    subject: "Study Notes",
    presets: [
      "Summarize these lecture notes into 5 key points",
      "Create exam flashcards from this topic",
      "Explain the hardest concept in simple words"
    ]
  },
  coding: {
    title: "Coding Assistant",
    subtitle: "Learn C, C++, Java, Python, HTML, CSS & JS with multilingual explanations.",
    placeholder: "Paste your code or ask a programming question...",
    mode: "coding",
    subject: "Programming",
    presets: [
      "Write a Java program to check prime numbers",
      "Explain recursion in Python with an example",
      "ಜಾವಾದಲ್ಲಿ ಲೂಪ್ ಎಂದರೇನು?"
    ]
  },
  maths: {
    title: "Maths Solver",
    subtitle: "Get step-by-step explanations for algebra, calculus, matrices, and probability.",
    placeholder: "Enter a maths problem (e.g., Integrate x^2 + 3x dx)...",
    mode: "maths",
    subject: "Mathematics",
    presets: [
      "Differentiate (3x^2 + 5x) step by step",
      "Solve the quadratic equation x^2 - 7x + 12 = 0",
      "Explain Bayes theorem with a simple example"
    ]
  },
  career: {
    title: "Career Guidance",
    subtitle: "Explore tech career paths, learning roadmaps, and interview preparation.",
    placeholder: "Ask about a career path or skill roadmap...",
    mode: "learn",
    subject: "Career",
    presets: [
      "Create a 3-month roadmap for Full Stack Development",
      "Skills needed for an AI / ML Engineer internship",
      "How to prepare for technical coding interviews"
    ]
  }
};

function FeatureTool({ toolKey }) {
  const config = TOOL_CONFIG[toolKey] || TOOL_CONFIG.coding;
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState(getSavedLanguage);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const fileRef = useRef(null);

  const handleRun = async (textToSend, docOverride) => {
    const activeFile = docOverride ?? uploadedDoc;
    const typed = (textToSend ?? prompt).trim();
    const query =
      typed ||
      (activeFile ? `Summarize "${activeFile.name}" into key points, definitions, and practice questions.` : "");
    if (!query || loading) return;

    setLoading(true);
    setError("");
    try {
      const data = await sendMessage({
        message: `[${config.title}] ${query}`,
        mode: config.mode,
        language,
        subject: config.subject,
        documentText: activeFile?.content || "",
        documentName: activeFile?.name || "",
        documentBase64: activeFile?.fileBase64 || "",
        documentMimeType: activeFile?.fileMimeType || ""
      });
      setAnswer(data.reply);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to reach EduBot AI backend. Check GEMINI_API_KEY in backend/.env."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const doc = await readUploadedDocument(file);
      setUploadedDoc(doc);
      const q = prompt.trim() || `Summarize "${doc.name}" into key points and 3 likely exam questions.`;
      await handleRun(q, doc);
    } catch (err) {
      setError(err.message || "Unable to read uploaded file.");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>{config.title}</h2>
        <p className="muted-text">{config.subtitle}</p>
      </div>

      <div className="preset-row">
        {config.presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPrompt(preset);
              handleRun(preset);
            }}
          >
            {preset}
          </button>
        ))}
      </div>

      <form
        className="card inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleRun();
        }}
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={config.placeholder}
        />
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGE_OPTIONS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
        {toolKey === "pdf" && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,.json,.pdf"
              hidden
              onChange={handleFileUpload}
            />
            <button
              type="button"
              className="btn-secondary"
              disabled={loading}
              onClick={() => fileRef.current?.click()}
            >
              <FileUp size={17} />
              <span>{uploadedDoc ? uploadedDoc.name : "Upload PDF / Notes"}</span>
            </button>
          </>
        )}
        <button type="submit" className="btn-primary" disabled={loading || (!prompt.trim() && !uploadedDoc)}>
          <Sparkles size={17} />
          <span>{loading ? "Thinking..." : "Ask EduBot AI"}</span>
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {answer && (
        <div className="card markdown-body">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

export default FeatureTool;
