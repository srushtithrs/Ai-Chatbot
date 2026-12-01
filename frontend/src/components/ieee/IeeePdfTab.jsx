import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { FileText, FileUp, Send } from "lucide-react";
import { summarizeIeeePdf } from "../../services/api";
import { readUploadedDocument } from "../../utils/fileUpload";

const PDF_LIMIT_BYTES = 10 * 1024 * 1024;

function IeeePdfTab({ language, mode }) {
  const fileRef = useRef(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [metaInfo, setMetaInfo] = useState(null);
  const [qaHistory, setQaHistory] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!/\.pdf$/i.test(file.name)) {
      setError("Please upload a valid .pdf research paper.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const doc = await readUploadedDocument(file, PDF_LIMIT_BYTES);
      setPdfDoc(doc);
      setQaHistory([]);

      const data = await summarizeIeeePdf({
        fileName: doc.name,
        pdfBase64: doc.fileBase64,
        language,
        mode
      });
      setAnalysis(data.analysis || "");
      setMetaInfo({
        sizeKb: data.sizeKb,
        estimatedPages: data.estimatedPages
      });
    } catch (err) {
      setPdfDoc(null);
      setAnalysis("");
      setMetaInfo(null);
      setError(err.response?.data?.error || err.message || "Unable to analyze PDF paper.");
    } finally {
      setLoading(false);
    }
  };

  const handleAskPdf = async (e) => {
    e.preventDefault();
    const cleanQ = question.trim();
    if (!cleanQ || !pdfDoc || loading) return;

    setError("");
    setLoading(true);
    try {
      const data = await summarizeIeeePdf({
        fileName: pdfDoc.name,
        pdfBase64: pdfDoc.fileBase64,
        question: cleanQ,
        language,
        mode
      });
      setQaHistory((prev) => [
        ...prev,
        { q: cleanQ, a: data.analysis }
      ]);
      setQuestion("");
    } catch (err) {
      setError(err.response?.data?.error || "Unable to answer PDF question right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ieee-glass-card">
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h3 style={{ margin: "0 0 4px 0" }}>PDF Research Paper Assistant</h3>
          <p className="muted-text" style={{ margin: 0, fontSize: "0.88rem" }}>
            Upload an IEEE `.pdf` paper (max 10 MB) for a structured 11-point breakdown and page-cited Q&A.
          </p>
        </div>

        <input ref={fileRef} type="file" accept=".pdf" hidden onChange={handleUploadPdf} />
        <button type="button" className="btn-primary" onClick={() => fileRef.current?.click()} disabled={loading}>
          <FileUp size={16} />
          <span>{loading ? "Processing PDF..." : "Upload Research PDF"}</span>
        </button>
      </div>

      {error && (
        <div className="alert-error" style={{ marginTop: 14 }}>
          {error}
        </div>
      )}

      {pdfDoc && (
        <div className="ieee-draft-banner" style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <FileText size={16} />
          <strong>{pdfDoc.name}</strong>
          {metaInfo?.sizeKb && <span>• {metaInfo.sizeKb} KB</span>}
          {metaInfo?.estimatedPages && <span>• ~{metaInfo.estimatedPages} pages detected</span>}
        </div>
      )}

      {loading && !analysis && (
        <div className="empty-state-box" style={{ marginTop: 14 }}>
          Reading and validating PDF pages with EduBot Research AI...
        </div>
      )}

      {!loading && !analysis && !error && (
        <div className="empty-state-box" style={{ marginTop: 14 }}>
          Upload a `.pdf` paper to generate Paper Summary, Problem Statement, Objectives, Methodology, Algorithms, Results, Advantages, Limitations, Future Scope, and Conclusion.
        </div>
      )}

      {analysis && (
        <div className="card markdown-body" style={{ marginTop: 16 }}>
          <ReactMarkdown>{analysis}</ReactMarkdown>
        </div>
      )}

      {pdfDoc && (
        <div style={{ marginTop: 16 }}>
          <h4 style={{ margin: "0 0 8px 0" }}>Ask Questions About This PDF (With Page Numbers)</h4>
          <form className="inline-form" onSubmit={handleAskPdf}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., What dataset and baseline algorithms are compared on pages 4-6?"
            />
            <button type="submit" className="btn-primary" disabled={loading || !question.trim()}>
              <Send size={15} />
              <span>{loading ? "Analyzing..." : "Ask PDF"}</span>
            </button>
          </form>

          {qaHistory.map((item, idx) => (
            <div key={idx} className="card" style={{ marginTop: 10 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Q: {item.q}</div>
              <div className="markdown-body">
                <ReactMarkdown>{item.a}</ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default IeeePdfTab;
