import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { generateNotes } from "../services/api";
import { FileText } from "lucide-react";

function Notes() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("concise");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError("");
    try {
      const data = await generateNotes(topic, style);
      setNotes(data.notes);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to generate notes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>AI Notes Generator</h2>
        <p className="muted-text">Create structured study notes for any topic</p>
      </div>

      <form onSubmit={handleGenerate} className="card inline-form">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter topic (e.g., Normalization in DBMS, Binary Trees)..."
        />
        <select value={style} onChange={(e) => setStyle(e.target.value)}>
          <option value="concise">Concise Summary</option>
          <option value="detailed">Detailed Notes</option>
          <option value="exam">Exam Revision Sheet</option>
        </select>
        <button type="submit" className="btn-primary" disabled={loading}>
          <FileText size={18} />
          <span>{loading ? "Generating..." : "Generate Notes"}</span>
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {notes && (
        <div className="card markdown-body">
          <ReactMarkdown>{notes}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

export default Notes;
