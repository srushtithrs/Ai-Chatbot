import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Check,
  Copy,
  FileUp,
  Languages,
  Sparkles,
  Volume2
} from "lucide-react";
import { translateText } from "../services/api";
import {
  getSavedLanguage,
  getSpeechLang,
  LANGUAGE_OPTIONS,
  TECH_GLOSSARY
} from "../data/languages";

const SAMPLE_SNIPPETS = [
  {
    label: "DBMS Definition",
    text: "A Database Management System (DBMS) stores, organizes, and retrieves data securely using SQL queries."
  },
  {
    label: "Java Loop + Code",
    text: "A for loop repeats a block of code a fixed number of times:\n\n```java\nfor (int i = 1; i <= 5; i++) {\n  System.out.println(i);\n}\n```"
  },
  {
    label: "Kannada Question",
    text: "DBMS ಎಂದರೆ Database Management System. ಇದು ಡೇಟಾವನ್ನು ಸಂಗ್ರಹಿಸಲು ಮತ್ತು ನಿರ್ವಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ."
  }
];

function Translator() {
  const [sourceText, setSourceText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState(() => {
    const saved = getSavedLanguage();
    return saved === "auto" ? "kannada" : saved;
  });
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const handleTranslate = async (e) => {
    e?.preventDefault();
    if (!sourceText.trim() || loading) return;

    setLoading(true);
    setError("");
    try {
      const data = await translateText(sourceText, targetLanguage);
      setTranslated(data.translatedText);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to translate text.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(txt|md|csv)$/i.test(file.name)) {
      setError("Upload a .txt, .md, or .csv file to load text directly into the translator.");
      return;
    }
    try {
      const content = await file.text();
      setSourceText(content.slice(0, 4000));
      setError("");
    } catch {
      setError("Could not read the selected file.");
    }
  };

  const handleCopy = async () => {
    if (!translated) return;
    try {
      await navigator.clipboard.writeText(translated);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSpeak = () => {
    if (!translated || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(translated.replace(/[#`*]/g, ""));
    utterance.lang = getSpeechLang(targetLanguage);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>AI Academic Translator</h2>
        <p className="muted-text">
          Translate notes, definitions, and study explanations between English, ಕನ್ನಡ (Kannada), and हिन्दी (Hindi) while preserving code and formulas
        </p>
      </div>

      <div className="preset-row">
        {SAMPLE_SNIPPETS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="btn-secondary"
            onClick={() => setSourceText(sample.text)}
          >
            {sample.label}
          </button>
        ))}

        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.csv"
          hidden
          onChange={handleFileUpload}
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => fileRef.current?.click()}
        >
          <FileUp size={16} />
          <span>Load Text File</span>
        </button>
      </div>

      <form onSubmit={handleTranslate} className="card auth-form" style={{ marginTop: 0 }}>
        <label>
          Study Text / Notes to Translate
          <textarea
            rows={5}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste notes, definitions, or questions in English, ಕನ್ನಡ, or हिन्दी..."
            required
          />
        </label>

        <div className="inline-form" style={{ alignItems: "center" }}>
          <label className="lang-select-wrap lang-selector-glow">
            <Languages size={15} color="var(--accent-primary)" />
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              aria-label="Target translation language"
            >
              {LANGUAGE_OPTIONS.filter((l) => l.id !== "auto").map((l) => (
                <option key={l.id} value={l.id}>
                  Translate to {l.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !sourceText.trim()}
          >
            <Sparkles size={16} />
            <span>{loading ? "Translating..." : "Translate Now"}</span>
          </button>
        </div>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {translated && (
        <div className="card">
          <div className="dashboard-section-header" style={{ marginBottom: 12 }}>
            <h3>Translated Output</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button type="button" className="btn-secondary" onClick={handleSpeak}>
                <Volume2 size={15} />
                <span>Listen</span>
              </button>
            </div>
          </div>
          <div className="markdown-body">
            <ReactMarkdown>{translated}</ReactMarkdown>
          </div>
        </div>
      )}

      <div className="card">
        <h3>English ↔ ಕನ್ನಡ & हिन्दी Technical Terminology</h3>
        <p className="muted-text" style={{ marginBottom: 14 }}>
          Click any term to load and practice it in the translator
        </p>
        <div className="feature-grid">
          {TECH_GLOSSARY.map((item) => (
            <button
              key={item.en}
              type="button"
              className="activity-row"
              style={{ cursor: "pointer", textAlign: "left" }}
              onClick={() =>
                setSourceText(`${item.en} (${item.kn} / ${item.hi}) is an important computer science concept.`)
              }
            >
              <div>
                <div className="activity-title">{item.en}</div>
                <div className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                  ಕನ್ನಡ: {item.kn} • हिन्दी: {item.hi}
                </div>
              </div>
              <span className="col-badge">Use</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Translator;
