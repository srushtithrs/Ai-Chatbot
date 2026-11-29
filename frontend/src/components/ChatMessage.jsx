import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Bookmark,
  Bot,
  Check,
  Copy,
  Languages,
  Pencil,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  User,
  Volume2,
  X
} from "lucide-react";
import { translateText } from "../services/api";
import { formatLanguageName, getSpeechLang } from "../data/languages";

function ChatMessage({
  role,
  text,
  language = "english",
  detectedLanguage,
  imagePreview,
  bookmarked,
  isLastAssistant,
  onBookmark,
  onRegenerate,
  onFeedback,
  onEdit
}) {
  const [copied, setCopied] = useState(false);
  const [voted, setVoted] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [translation, setTranslation] = useState(null); // { lang, text }
  const [translating, setTranslating] = useState(false);
  const [ttsNotice, setTtsNotice] = useState("");

  const activeText = translation?.text || text;
  const activeSpeechLang = getSpeechLang(translation?.lang || language);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleSpeak = () => {
    if (!("speechSynthesis" in window)) {
      setTtsNotice("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const prefix = activeSpeechLang.split("-")[0];
    const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    const utterance = new SpeechSynthesisUtterance(activeText.replace(/[#`*]/g, ""));
    utterance.lang = activeSpeechLang;
    if (matchedVoice) {
      utterance.voice = matchedVoice;
      setTtsNotice("");
    } else if (prefix !== "en") {
      setTtsNotice(`No local ${prefix.toUpperCase()} voice installed; using browser default speech.`);
    }
    window.speechSynthesis.speak(utterance);
  };

  const handleTranslate = async (targetLang) => {
    if (translation?.lang === targetLang) {
      setTranslation(null);
      return;
    }
    setTranslating(true);
    try {
      const data = await translateText(text, targetLang);
      setTranslation({ lang: targetLang, text: data.translatedText });
    } catch {
      setTtsNotice("Unable to translate answer right now.");
    } finally {
      setTranslating(false);
    }
  };

  const handleVote = (positive) => {
    if (voted !== null) return;
    setVoted(positive ? "up" : "down");
    onFeedback?.(positive);
  };

  const handleSaveEdit = () => {
    const clean = draft.trim();
    if (!clean) return;
    setEditing(false);
    onEdit?.(clean);
  };

  return (
    <div className={`message ${role}`}>
      <div className="message-avatar">
        {role === "assistant" ? <Bot size={20} /> : <User size={20} />}
      </div>

      <div className="message-body-wrap">
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Uploaded study question"
            className="message-image-preview"
          />
        )}

        {role === "assistant" && detectedLanguage && (
          <div className="detected-lang-row">
            <span className="detected-lang-pill">
              Detected: {formatLanguageName(detectedLanguage)}
            </span>
          </div>
        )}

        {editing ? (
          <div className="msg-edit-box">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="message-actions-row">
              <button type="button" className="msg-action-btn active" onClick={handleSaveEdit}>
                <Check size={13} />
                <span>Save & Resend</span>
              </button>
              <button
                type="button"
                className="msg-action-btn"
                onClick={() => {
                  setDraft(text);
                  setEditing(false);
                }}
              >
                <X size={13} />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="message-content">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        )}

        {translation && (
          <div className="translated-panel">
            <div className="translated-panel-header">
              <span>
                <Languages size={13} /> {formatLanguageName(translation.lang)}
              </span>
              <button
                type="button"
                className="inline-clear-btn"
                onClick={() => setTranslation(null)}
                aria-label="Hide translation"
              >
                <X size={13} />
              </button>
            </div>
            <div className="message-content">
              <ReactMarkdown>{translation.text}</ReactMarkdown>
            </div>
          </div>
        )}

        {ttsNotice && (
          <div className="muted-text" style={{ fontSize: "0.75rem", margin: 0 }}>
            {ttsNotice}
          </div>
        )}

        {role === "user" && !editing && onEdit && (
          <div className="message-actions-row">
            <button
              type="button"
              className="msg-edit-inline-btn"
              onClick={() => {
                setDraft(text);
                setEditing(true);
              }}
            >
              <Pencil size={12} />
              <span>Edit</span>
            </button>
          </div>
        )}

        {role === "assistant" && (
          <div className="message-actions-row">
            <button type="button" className="msg-action-btn" onClick={handleCopy}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>

            {onBookmark && (
              <button
                type="button"
                className={`msg-action-btn ${bookmarked ? "active" : ""}`}
                onClick={onBookmark}
              >
                <Bookmark size={13} />
                <span>{bookmarked ? "Saved" : "Bookmark"}</span>
              </button>
            )}

            <button type="button" className="msg-action-btn" onClick={handleSpeak}>
              <Volume2 size={13} />
              <span>Listen</span>
            </button>

            <div className="translate-btn-group">
              {[
                { id: "english", label: "EN" },
                { id: "kannada", label: "ಕನ್ನಡ" },
                { id: "hindi", label: "हिन्दी" }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  disabled={translating}
                  className={`msg-action-btn ${translation?.lang === t.id ? "active" : ""}`}
                  onClick={() => handleTranslate(t.id)}
                  title={`Translate to ${t.label}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {isLastAssistant && onRegenerate && (
              <button type="button" className="msg-action-btn" onClick={onRegenerate}>
                <RefreshCw size={13} />
                <span>Regenerate</span>
              </button>
            )}

            {onFeedback && (
              <div className="msg-feedback-group">
                <button
                  type="button"
                  className={`msg-action-btn ${voted === "up" ? "active" : ""}`}
                  onClick={() => handleVote(true)}
                  aria-label="Helpful answer"
                >
                  <ThumbsUp size={13} />
                </button>
                <button
                  type="button"
                  className={`msg-action-btn ${voted === "down" ? "active" : ""}`}
                  onClick={() => handleVote(false)}
                  aria-label="Needs improvement"
                >
                  <ThumbsDown size={13} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatMessage;
