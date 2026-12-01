import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy, FilePenLine, Sparkles } from "lucide-react";

function IeeeReportTab({
  form,
  setForm,
  onGenerate,
  loading,
  draftMarkdown,
  setDraftMarkdown,
  savedProjects
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!draftMarkdown) return;
    try {
      await navigator.clipboard.writeText(draftMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="ieee-glass-card">
      <div className="ieee-two-col">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGenerate();
          }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <h3 style={{ margin: "0 0 4px 0" }}>IEEE Project Report Generator</h3>
          <div className="ieee-draft-banner">
            AI-generated report outputs are <strong>editable drafts</strong>. Experimental metrics and verified references are left as placeholders unless provided.
          </div>

          <input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Project Title (required)"
            required
          />

          <select
            value={form.domain}
            onChange={(e) => setForm((p) => ({ ...p, domain: e.target.value }))}
          >
            <option value="AIML">AIML</option>
            <option value="CSE">CSE</option>
            <option value="IoT">IoT</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Data Science">Data Science</option>
            <option value="Cloud Computing">Cloud Computing</option>
            <option value="Robotics">Robotics</option>
          </select>

          <textarea
            rows={3}
            value={form.problemStatement}
            onChange={(e) => setForm((p) => ({ ...p, problemStatement: e.target.value }))}
            placeholder="Problem Statement (required)"
            required
          />

          <input
            value={form.technologies}
            onChange={(e) => setForm((p) => ({ ...p, technologies: e.target.value }))}
            placeholder="Technologies Used (e.g., React, Node.js, MySQL, Python, TensorFlow)"
          />

          <textarea
            rows={2}
            value={form.objectives}
            onChange={(e) => setForm((p) => ({ ...p, objectives: e.target.value }))}
            placeholder="Project Objectives"
          />

          <button type="submit" className="btn-primary" disabled={loading || !form.title.trim() || !form.problemStatement.trim()}>
            <Sparkles size={16} />
            <span>{loading ? "Generating Draft..." : "Generate IEEE Report Draft"}</span>
          </button>
        </form>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
              <FilePenLine size={16} />
              <span>Editable Report Draft</span>
            </h4>
            {draftMarkdown && (
              <button type="button" className="btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copied" : "Copy Markdown"}</span>
              </button>
            )}
          </div>

          {draftMarkdown ? (
            <>
              <textarea
                rows={10}
                value={draftMarkdown}
                onChange={(e) => setDraftMarkdown(e.target.value)}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.85rem" }}
              />
              <div className="card markdown-body" style={{ marginTop: 12, maxHeight: 340, overflowY: "auto" }}>
                <ReactMarkdown>{draftMarkdown}</ReactMarkdown>
              </div>
            </>
          ) : (
            <div className="empty-state-box">
              Fill out the form and generate a structured 13-section IEEE project report draft.
            </div>
          )}
        </div>
      </div>

      {savedProjects.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <h4 style={{ margin: "0 0 8px 0" }}>Saved Report Drafts ({savedProjects.length})</h4>
          <div className="preset-row">
            {savedProjects.map((proj) => (
              <button
                key={proj.project_id}
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setForm({
                    title: proj.title || "",
                    domain: proj.domain || "AIML",
                    problemStatement: proj.problem_statement || "",
                    technologies: proj.technologies || "",
                    objectives: proj.objectives || ""
                  });
                  setDraftMarkdown(proj.report_markdown || "");
                }}
              >
                {proj.title} ({proj.domain})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default IeeeReportTab;
