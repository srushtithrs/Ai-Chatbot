import { useState } from "react";
import { Check, Compass, Copy, Lightbulb, Quote, Scale, Sparkles } from "lucide-react";

const IDEA_DOMAINS = [
  "CSE",
  "AIML",
  "IoT",
  "Cybersecurity",
  "Robotics",
  "Data Science",
  "Cloud Computing"
];

function IeeeToolsTab({
  citationForm,
  setCitationForm,
  citationResult,
  onGenerateCitation,
  comparePapersList,
  compareTable,
  onRemoveComparePaper,
  onRunCompare,
  gapTopic,
  setGapTopic,
  gapResult,
  onFindGaps,
  ideasDomain,
  setIdeasDomain,
  ideasList,
  onGenerateIdeas,
  onUseIdeaForReport,
  loadingState
}) {
  const [copiedCitation, setCopiedCitation] = useState(false);

  const handleCopyCitation = async () => {
    if (!citationResult?.citation) return;
    try {
      await navigator.clipboard.writeText(citationResult.citation);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* IEEE Citation Generator */}
      <div className="ieee-glass-card">
        <h3 style={{ margin: "0 0 10px 0", display: "flex", alignItems: "center", gap: 8 }}>
          <Quote size={18} />
          <span>IEEE Citation Generator</span>
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGenerateCitation();
          }}
        >
          <div className="ieee-filter-grid">
            <input
              value={citationForm.authors}
              onChange={(e) => setCitationForm((p) => ({ ...p, authors: e.target.value }))}
              placeholder="Authors (e.g., A. Sharma, B. Nair) *"
              required
            />
            <input
              value={citationForm.title}
              onChange={(e) => setCitationForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Paper Title *"
              required
            />
            <input
              value={citationForm.venue}
              onChange={(e) => setCitationForm((p) => ({ ...p, venue: e.target.value }))}
              placeholder="Journal or Conference Name"
            />
            <input
              value={citationForm.volume}
              onChange={(e) => setCitationForm((p) => ({ ...p, volume: e.target.value }))}
              placeholder="Volume (e.g., 12)"
            />
            <input
              value={citationForm.issue}
              onChange={(e) => setCitationForm((p) => ({ ...p, issue: e.target.value }))}
              placeholder="Issue (e.g., 4)"
            />
            <input
              value={citationForm.pages}
              onChange={(e) => setCitationForm((p) => ({ ...p, pages: e.target.value }))}
              placeholder="Page Numbers (e.g., 101-112)"
            />
            <input
              value={citationForm.year}
              onChange={(e) => setCitationForm((p) => ({ ...p, year: e.target.value }))}
              placeholder="Publication Year (e.g., 2024)"
            />
            <input
              value={citationForm.doi}
              onChange={(e) => setCitationForm((p) => ({ ...p, doi: e.target.value }))}
              placeholder="DOI (optional)"
            />
          </div>

          <div style={{ marginTop: 12 }}>
            <button type="submit" className="btn-primary" disabled={loadingState.citation}>
              <Quote size={15} />
              <span>{loadingState.citation ? "Formatting..." : "Generate IEEE Citation"}</span>
            </button>
          </div>
        </form>

        {citationResult && (
          <div className="card" style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
              <p style={{ margin: 0, lineHeight: 1.5 }}>{citationResult.citation}</p>
              <button type="button" className="btn-secondary" onClick={handleCopyCitation}>
                {copiedCitation ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCitation ? "Copied" : "Copy"}</span>
              </button>
            </div>
            {citationResult.missingFields?.length > 0 && (
              <p className="muted-text" style={{ margin: "8px 0 0 0", fontSize: "0.8rem" }}>
                Not included (no invented values): {citationResult.missingFields.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Paper Comparison Table */}
      <div className="ieee-glass-card">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Scale size={18} />
            <span>Paper Comparison ({comparePapersList.length} selected)</span>
          </h3>
          <button
            type="button"
            className="btn-primary"
            disabled={comparePapersList.length < 2 || loadingState.compare}
            onClick={onRunCompare}
          >
            <Scale size={15} />
            <span>{loadingState.compare ? "Comparing..." : "Compare Selected Papers"}</span>
          </button>
        </div>

        {comparePapersList.length === 0 ? (
          <div className="empty-state-box" style={{ marginTop: 12 }}>
            Click <strong>Compare</strong> on two or more papers in Paper Search or Saved Papers to compare them in a matrix.
          </div>
        ) : (
          <div className="preset-row" style={{ marginTop: 10 }}>
            {comparePapersList.map((p) => (
              <button
                key={p.externalId}
                type="button"
                className="chip"
                onClick={() => onRemoveComparePaper(p.externalId)}
              >
                {p.title.slice(0, 46)}... ✕
              </button>
            ))}
          </div>
        )}

        {compareTable && (
          <div className="ieee-compare-table-wrap" style={{ marginTop: 14 }}>
            <table className="ieee-compare-table">
              <thead>
                <tr>
                  <th>Criterion</th>
                  {compareTable.papers.map((title, idx) => (
                    <th key={idx}>{title}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareTable.rows.map((row) => (
                  <tr key={row.criterion}>
                    <td>
                      <strong>{row.criterion}</strong>
                    </td>
                    {row.values.map((val, idx) => (
                      <td key={idx}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Research Gap Finder */}
      <div className="ieee-glass-card">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Compass size={18} />
            <span>Research Gap Finder</span>
          </h3>
        </div>

        <form
          className="inline-form"
          style={{ marginTop: 10 }}
          onSubmit={(e) => {
            e.preventDefault();
            onFindGaps();
          }}
        >
          <input
            value={gapTopic}
            onChange={(e) => setGapTopic(e.target.value)}
            placeholder="Enter a research topic (or use your selected Compare papers)..."
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={loadingState.gaps || (!gapTopic.trim() && comparePapersList.length === 0)}
          >
            <Compass size={15} />
            <span>{loadingState.gaps ? "Analyzing..." : "Find Research Gaps"}</span>
          </button>
        </form>

        {!gapResult ? (
          <div className="empty-state-box" style={{ marginTop: 12 }}>
            Enter a topic (e.g., <em>AI-based Attendance Systems</em> or <em>Federated Learning</em>) or select papers via <strong>Compare</strong> to uncover open research gaps and baseline directions.
          </div>
        ) : (
          <div style={{ marginTop: 14 }}>
            <div className="ieee-draft-banner" style={{ marginBottom: 12 }}>
              {gapResult.summary}
            </div>
            <div className="ieee-paper-grid">
              {(gapResult.gaps || []).map((g, idx) => (
                <div key={idx} className="ieee-paper-card">
                  <div>
                    <h4 style={{ margin: "0 0 6px 0" }}>{g.title}</h4>
                    <p style={{ fontSize: "0.86rem", margin: "0 0 6px 0" }}>
                      <strong>Gap / Limitation:</strong> {g.description}
                    </p>
                    <p style={{ fontSize: "0.86rem", margin: "0 0 6px 0" }}>
                      <strong>Suggested Approach:</strong> {g.suggestedApproach}
                    </p>
                    <p className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                      <strong>Suggested Baseline:</strong> {g.suggestedBaseline}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() =>
                      onUseIdeaForReport(
                        {
                          title: g.title,
                          problemStatement: g.description,
                          technologies: g.suggestedBaseline,
                          expectedOutcome: g.suggestedApproach
                        },
                        ideasDomain
                      )
                    }
                  >
                    Turn into Report Draft →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Project Idea Generator */}
      <div className="ieee-glass-card">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Lightbulb size={18} />
            <span>Engineering Project Idea Generator</span>
          </h3>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select value={ideasDomain} onChange={(e) => setIdeasDomain(e.target.value)}>
              {IDEA_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-primary"
              disabled={loadingState.ideas}
              onClick={() => onGenerateIdeas(ideasDomain)}
            >
              <Sparkles size={15} />
              <span>{loadingState.ideas ? "Generating..." : "Generate Ideas"}</span>
            </button>
          </div>
        </div>

        {ideasList.length === 0 ? (
          <div className="empty-state-box" style={{ marginTop: 12 }}>
            Choose an engineering domain (CSE, AIML, IoT, Cybersecurity, Robotics, Data Science, Cloud Computing) and click <strong>Generate Ideas</strong>.
          </div>
        ) : (
          <div className="ieee-paper-grid" style={{ marginTop: 14 }}>
            {ideasList.map((idea, idx) => (
              <div key={idx} className="ieee-paper-card">
                <div>
                  <h4 style={{ margin: "0 0 8px 0" }}>{idea.title}</h4>
                  <p style={{ fontSize: "0.86rem", margin: "0 0 6px 0" }}>
                    <strong>Problem:</strong> {idea.problemStatement}
                  </p>
                  <p style={{ fontSize: "0.86rem", margin: "0 0 6px 0" }}>
                    <strong>Solution:</strong> {idea.proposedSolution}
                  </p>
                  <p style={{ fontSize: "0.84rem", margin: "0 0 6px 0" }}>
                    <strong>Technologies:</strong>{" "}
                    {Array.isArray(idea.technologies) ? idea.technologies.join(", ") : idea.technologies}
                  </p>
                  <p style={{ fontSize: "0.84rem", margin: "0 0 6px 0" }}>
                    <strong>Expected Outcome:</strong> {idea.expectedOutcome}
                  </p>
                  <p className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                    <strong>Research Direction:</strong> {idea.researchDirection}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onUseIdeaForReport(idea, ideasDomain)}
                >
                  Send to Report Generator →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default IeeeToolsTab;
