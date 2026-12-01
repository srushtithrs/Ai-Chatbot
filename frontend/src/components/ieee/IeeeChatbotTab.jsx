import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, Check, Copy, Eraser, Send, X } from "lucide-react";

const IEEE_MODES = [
  { id: "beginner", label: "Beginner Mode" },
  { id: "simple", label: "Simple Mode" },
  { id: "technical", label: "Technical Mode" },
  { id: "research", label: "Research Mode" },
  { id: "exam", label: "Exam Mode" }
];

const SUGGESTED_QUESTIONS = [
  "Explain this research paper in simple English.",
  "Find research papers about AI-based attendance systems.",
  "Give me innovative AIML project ideas.",
  "Explain the methodology of this paper.",
  "What is the research gap?",
  "Compare these two research papers.",
  "Generate an IEEE-style abstract.",
  "Explain this topic in Kannada.",
  "Explain this topic in Hindi."
];

function IeeeChatbotTab({
  messages,
  mode,
  setMode,
  language,
  languages,
  setLanguage,
  loading,
  focusedPaper,
  onClearFocusedPaper,
  onSendMessage,
  onClearChat
}) {
  const [input, setInput] = useState("");
  const [copiedIdx, setCopiedIdx] = useState(null);

  const submitPrompt = (text) => {
    const clean = (text ?? input).trim();
    if (!clean || loading) return;
    if (!text) setInput("");
    onSendMessage(clean);
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="ieee-glass-card">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          marginBottom: 14
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            {IEEE_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn-secondary" onClick={onClearChat} disabled={loading}>
          <Eraser size={15} />
          <span>Clear Chat</span>
        </button>
      </div>

      {focusedPaper && (
        <div className="ieee-draft-banner" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span>
            <strong>Focused Paper:</strong> {focusedPaper.title}
          </span>
          <button type="button" className="btn-secondary" onClick={onClearFocusedPaper}>
            <X size={14} />
          </button>
        </div>
      )}

      <div className="preset-row" style={{ marginBottom: 14 }}>
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            className="chip"
            disabled={loading}
            onClick={() => submitPrompt(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="chat-window" style={{ minHeight: 320, maxHeight: 460 }}>
        {messages.length === 0 ? (
          <div className="empty-state-box">
            <Bot size={24} style={{ marginBottom: 8 }} />
            <div>Ask any IEEE research question, request a methodology breakdown, or click a suggested prompt above.</div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={msg.chat_id || idx} className={`chat-bubble ${msg.role}`}>
              <div className="markdown-body">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
              {msg.role === "assistant" && (
                <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: "4px 10px", fontSize: "0.78rem" }}
                    onClick={() => handleCopy(msg.content, idx)}
                  >
                    {copiedIdx === idx ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedIdx === idx ? "Copied" : "Copy Answer"}</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="chat-bubble assistant">
            <div className="typing-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>

      <form
        className="chat-input"
        style={{ marginTop: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt();
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about methodologies, IEEE abstracts, research gaps, or translations..."
        />
        <button type="submit" disabled={loading || !input.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export default IeeeChatbotTab;
