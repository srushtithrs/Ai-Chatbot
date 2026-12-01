import { Bookmark, Check, ExternalLink, MessageSquare, Quote, Scale, Search } from "lucide-react";

const RESEARCH_CATEGORIES = [
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Internet of Things",
  "Cybersecurity",
  "Blockchain",
  "Cloud Computing",
  "Data Science",
  "Robotics",
  "Computer Vision"
];

function IeeeSearchTab({
  query,
  setQuery,
  filters,
  setFilters,
  onSearch,
  loading,
  papers,
  searchNotice,
  recentSearches,
  savedExternalIds,
  onSavePaper,
  onAskAi,
  onFillCitation,
  compareIds,
  onToggleCompare
}) {
  return (
    <div className="ieee-glass-card">
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(query);
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search IEEE research topics (e.g., Artificial Intelligence, Blockchain, Robotics)..."
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          <Search size={16} />
          <span>{loading ? "Searching..." : "Search Papers"}</span>
        </button>
      </form>

      <div className="ieee-filter-grid">
        <input
          type="number"
          min="1990"
          max="2026"
          value={filters.year}
          onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
          placeholder="Filter by Year (e.g., 2024)"
        />
        <input
          value={filters.author}
          onChange={(e) => setFilters((prev) => ({ ...prev, author: e.target.value }))}
          placeholder="Filter by Author"
        />
        <select
          value={filters.subject}
          onChange={(e) => setFilters((prev) => ({ ...prev, subject: e.target.value }))}
        >
          <option value="all">All Subjects</option>
          {RESEARCH_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={filters.publicationType}
          onChange={(e) => setFilters((prev) => ({ ...prev, publicationType: e.target.value }))}
        >
          <option value="all">All Publication Types</option>
          <option value="Journals">Journals</option>
          <option value="Conferences">Conferences</option>
          <option value="Transactions">Transactions</option>
        </select>
      </div>

      <div style={{ marginTop: 14 }}>
        <div className="muted-text" style={{ fontSize: "0.82rem", marginBottom: 6 }}>
          Research Categories:
        </div>
        <div className="preset-row">
          {RESEARCH_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery(cat);
                onSearch(cat);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {recentSearches.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <span className="muted-text" style={{ fontSize: "0.82rem", marginRight: 8 }}>
            Recent Searches:
          </span>
          {recentSearches.slice(0, 6).map((item) => (
            <button
              key={item.search_id}
              type="button"
              className="chip"
              style={{ marginRight: 6, marginTop: 4 }}
              onClick={() => {
                setQuery(item.query_text);
                onSearch(item.query_text);
              }}
            >
              {item.query_text} ({item.results_count})
            </button>
          ))}
        </div>
      )}

      {searchNotice && (
        <div className="ieee-draft-banner" style={{ marginTop: 14 }}>
          {searchNotice}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        {loading ? (
          <div className="empty-state-box">Searching IEEE metadata records...</div>
        ) : papers.length === 0 ? (
          <div className="empty-state-box">
            Enter a research topic above or click a category pill to browse IEEE research papers.
          </div>
        ) : (
          <div className="ieee-paper-grid">
            {papers.map((paper) => {
              const isSaved = savedExternalIds.has(paper.externalId);
              const isCompared = compareIds.has(paper.externalId);
              return (
                <article key={paper.externalId} className="ieee-paper-card">
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                      <span className={paper.isDemo ? "ieee-badge-demo" : "ieee-badge-live"}>
                        {paper.isDemo ? "DEMO DATA" : "IEEE LIVE"}
                      </span>
                      <span className="muted-text" style={{ fontSize: "0.78rem" }}>
                        {paper.publicationYear || "N/A"} • {paper.publicationType || "Article"}
                      </span>
                    </div>

                    <h4 style={{ margin: "0 0 6px 0", lineHeight: 1.35 }}>{paper.title}</h4>
                    <p className="muted-text" style={{ fontSize: "0.84rem", margin: "0 0 4px 0" }}>
                      <strong>Authors:</strong> {paper.authors}
                    </p>
                    <p className="muted-text" style={{ fontSize: "0.82rem", margin: "0 0 8px 0" }}>
                      <strong>Publication:</strong> {paper.publicationName} •{" "}
                      <strong>Access:</strong> {paper.accessType || "Metadata Only"}
                    </p>
                    <p style={{ fontSize: "0.88rem", lineHeight: 1.5, margin: "0 0 8px 0" }}>
                      {paper.abstract}
                    </p>
                    {paper.doi && (
                      <div className="muted-text" style={{ fontSize: "0.78rem" }}>
                        DOI: <code>{paper.doi}</code>
                      </div>
                    )}
                  </div>

                  <div className="preset-row" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onSavePaper(paper)}
                      disabled={isSaved}
                    >
                      {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
                      <span>{isSaved ? "Saved" : "Save Paper"}</span>
                    </button>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onAskAi(paper)}
                    >
                      <MessageSquare size={14} />
                      <span>Ask AI</span>
                    </button>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => onFillCitation(paper)}
                    >
                      <Quote size={14} />
                      <span>Cite</span>
                    </button>

                    <button
                      type="button"
                      className={isCompared ? "btn-primary" : "btn-secondary"}
                      onClick={() => onToggleCompare(paper)}
                    >
                      <Scale size={14} />
                      <span>{isCompared ? "Comparing" : "Compare"}</span>
                    </button>

                    {paper.ieeeUrl && (
                      <a
                        href={paper.ieeeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary"
                        style={{ textDecoration: "none" }}
                      >
                        <ExternalLink size={14} />
                        <span>IEEE Xplore</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default IeeeSearchTab;
