import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  FileText,
  FileUp,
  MessageSquare,
  Microscope,
  Quote,
  Search,
  Trash2
} from "lucide-react";
import {
  clearIeeeChat,
  compareIeeePapers,
  deleteSavedIeeePaper,
  findIeeeResearchGaps,
  generateIeeeCitation,
  generateIeeeProjectIdeas,
  generateIeeeReport,
  getIeeeOverview,
  saveIeeePaper,
  searchIeeePapers,
  sendIeeeChat
} from "../services/api";
import IeeeSearchTab from "../components/ieee/IeeeSearchTab";
import IeeeChatbotTab from "../components/ieee/IeeeChatbotTab";
import IeeePdfTab from "../components/ieee/IeeePdfTab";
import IeeeReportTab from "../components/ieee/IeeeReportTab";
import IeeeToolsTab from "../components/ieee/IeeeToolsTab";

const IEEE_LANGUAGES = [
  { id: "english", label: "English" },
  { id: "kannada", label: "ಕನ್ನಡ (Kannada)" },
  { id: "hindi", label: "हिन्दी (Hindi)" },
  { id: "telugu", label: "తెలుగు (Telugu)" },
  { id: "tamil", label: "தமிழ் (Tamil)" }
];

const WORKSPACE_TABS = [
  { id: "search", label: "Paper Search", icon: Search },
  { id: "chat", label: "IEEE AI Chatbot", icon: MessageSquare },
  { id: "pdf", label: "PDF Research Assistant", icon: FileUp },
  { id: "report", label: "Project Report Draft", icon: FileText },
  { id: "tools", label: "Citations, Gaps & Compare", icon: Quote }
];

function IeeeResearch() {
  const [activeTab, setActiveTab] = useState("search");
  const [language, setLanguage] = useState("english");
  const [chatMode, setChatMode] = useState("research");
  const [errorBanner, setErrorBanner] = useState("");
  const [overviewLoading, setOverviewLoading] = useState(true);

  const [ieeeConfigured, setIeeeConfigured] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [savedPapers, setSavedPapers] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);

  // Search state
  const [query, setQuery] = useState("Artificial Intelligence");
  const [filters, setFilters] = useState({
    year: "",
    author: "",
    subject: "all",
    publicationType: "all"
  });
  const [papers, setPapers] = useState([]);
  const [searchNotice, setSearchNotice] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  // Chatbot state
  const [chatLoading, setChatLoading] = useState(false);
  const [focusedPaper, setFocusedPaper] = useState(null);

  // Report state
  const [reportForm, setReportForm] = useState({
    title: "",
    domain: "AIML",
    problemStatement: "",
    technologies: "",
    objectives: ""
  });
  const [reportDraft, setReportDraft] = useState("");
  const [reportLoading, setReportLoading] = useState(false);

  // Citation / Compare / Ideas state
  const [citationForm, setCitationForm] = useState({
    authors: "",
    title: "",
    venue: "",
    volume: "",
    issue: "",
    pages: "",
    year: "",
    doi: ""
  });
  const [citationResult, setCitationResult] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [compareTable, setCompareTable] = useState(null);
  const [gapTopic, setGapTopic] = useState("");
  const [gapResult, setGapResult] = useState(null);
  const [ideasDomain, setIdeasDomain] = useState("AIML");
  const [ideasList, setIdeasList] = useState([]);
  const [toolsLoading, setToolsLoading] = useState({
    citation: false,
    compare: false,
    gaps: false,
    ideas: false
  });

  const savedExternalIds = useMemo(
    () => new Set(savedPapers.map((p) => p.externalId)),
    [savedPapers]
  );

  const compareIds = useMemo(
    () => new Set(compareList.map((p) => p.externalId)),
    [compareList]
  );

  const loadOverview = async () => {
    try {
      const data = await getIeeeOverview();
      setIeeeConfigured(Boolean(data.ieeeConfigured));
      setRecentSearches(data.searchHistory || []);
      setSavedPapers(data.savedPapers || []);
      setChatMessages(data.chatHistory || []);
      setSavedProjects(data.projects || []);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to load IEEE Research workspace.");
    } finally {
      setOverviewLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getIeeeOverview();
        if (cancelled) return;
        setIeeeConfigured(Boolean(data.ieeeConfigured));
        setRecentSearches(data.searchHistory || []);
        setSavedPapers(data.savedPapers || []);
        setChatMessages(data.chatHistory || []);
        setSavedProjects(data.projects || []);
      } catch (err) {
        if (!cancelled) {
          setErrorBanner(err.response?.data?.error || "Unable to load IEEE Research workspace.");
        }
      } finally {
        if (!cancelled) setOverviewLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async (overrideQuery) => {
    const cleanQ = (overrideQuery ?? query).trim();
    if (!cleanQ) {
      setErrorBanner("Please enter a research topic to search.");
      return;
    }
    setSearchLoading(true);
    setErrorBanner("");
    try {
      const data = await searchIeeePapers({
        querytext: cleanQ,
        year: filters.year,
        author: filters.author,
        subject: filters.subject,
        publicationType: filters.publicationType
      });
      setPapers(data.papers || []);
      setSearchNotice(data.notice || "");
      setIeeeConfigured(Boolean(data.ieeeConfigured));
      loadOverview();
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to complete IEEE paper search.");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSavePaper = async (paper) => {
    setErrorBanner("");
    try {
      await saveIeeePaper(paper);
      loadOverview();
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to save paper.");
    }
  };

  const handleDeleteSaved = async (paperId) => {
    setErrorBanner("");
    try {
      await deleteSavedIeeePaper(paperId);
      setSavedPapers((prev) => prev.filter((p) => p.paperId !== paperId));
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to remove saved paper.");
    }
  };

  const handleSendChat = async (text) => {
    setChatLoading(true);
    setErrorBanner("");
    setChatMessages((prev) => [...prev, { role: "user", content: text }]);
    try {
      const paperContext = focusedPaper
        ? `Title: ${focusedPaper.title}\nAuthors: ${focusedPaper.authors}\nAbstract: ${focusedPaper.abstract}`
        : "";
      const data = await sendIeeeChat({
        message: text,
        mode: chatMode,
        language,
        paperContext
      });
      setChatMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to send research chat question.");
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await clearIeeeChat();
      setChatMessages([]);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to clear research chat.");
    }
  };

  const handleToggleCompare = (paper) => {
    setCompareList((prev) => {
      if (prev.some((p) => p.externalId === paper.externalId)) {
        return prev.filter((p) => p.externalId !== paper.externalId);
      }
      if (prev.length >= 4) {
        setErrorBanner("You can compare up to 4 papers at a time.");
        return prev;
      }
      return [...prev, paper];
    });
  };

  const handleRunCompare = async () => {
    setToolsLoading((p) => ({ ...p, compare: true }));
    setErrorBanner("");
    try {
      const data = await compareIeeePapers({ papers: compareList, language });
      setCompareTable(data);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to compare selected papers.");
    } finally {
      setToolsLoading((p) => ({ ...p, compare: false }));
    }
  };

  const handleGenerateCitation = async () => {
    setToolsLoading((p) => ({ ...p, citation: true }));
    setErrorBanner("");
    try {
      const data = await generateIeeeCitation(citationForm);
      setCitationResult(data);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to generate IEEE citation.");
    } finally {
      setToolsLoading((p) => ({ ...p, citation: false }));
    }
  };

  const handleGenerateIdeas = async (domain) => {
    setToolsLoading((p) => ({ ...p, ideas: true }));
    setErrorBanner("");
    try {
      const data = await generateIeeeProjectIdeas({ domain, language });
      setIdeasList(data.ideas || []);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to generate project ideas.");
    } finally {
      setToolsLoading((p) => ({ ...p, ideas: false }));
    }
  };

  const handleFindGaps = async () => {
    setToolsLoading((p) => ({ ...p, gaps: true }));
    setErrorBanner("");
    try {
      const data = await findIeeeResearchGaps({
        topic: gapTopic,
        papers: compareList,
        language
      });
      setGapResult(data);
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to analyze research gaps.");
    } finally {
      setToolsLoading((p) => ({ ...p, gaps: false }));
    }
  };

  const handleGenerateReport = async () => {
    setReportLoading(true);
    setErrorBanner("");
    try {
      const data = await generateIeeeReport({ ...reportForm, language });
      setReportDraft(data.reportMarkdown || "");
      loadOverview();
    } catch (err) {
      setErrorBanner(err.response?.data?.error || "Unable to generate IEEE project report draft.");
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="page-container ieee-shell">
      <section className="ieee-hero-glass">
        <div className="ieee-hero-top">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div className="col-nav-icon tile-sapphire">
                <Microscope size={18} color="#ffffff" />
              </div>
              <h2 className="ieee-hero-title">IEEE Research Assistant</h2>
            </div>
            <p style={{ margin: 0, color: "#cbd5e1" }}>
              Your AI-powered research companion for IEEE papers, PDF analysis, citations & project reports.
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <span className={ieeeConfigured ? "ieee-badge-live" : "ieee-badge-demo"}>
              {ieeeConfigured ? "IEEE Xplore API Live" : "DEMO DATA Mode (Add IEEE_API_KEY)"}
            </span>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              {IEEE_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ieee-kpi-grid">
          <div className="ieee-kpi-box">
            <span className="ieee-kpi-label">Total Papers Found</span>
            <span className="ieee-kpi-value">{papers.length}</span>
          </div>
          <div className="ieee-kpi-box">
            <span className="ieee-kpi-label">Saved Research Papers</span>
            <span className="ieee-kpi-value">{overviewLoading ? "--" : savedPapers.length}</span>
          </div>
          <div className="ieee-kpi-box">
            <span className="ieee-kpi-label">Recent Searches</span>
            <span className="ieee-kpi-value">{overviewLoading ? "--" : recentSearches.length}</span>
          </div>
          <div className="ieee-kpi-box">
            <span className="ieee-kpi-label">Saved Report Drafts</span>
            <span className="ieee-kpi-value">{overviewLoading ? "--" : savedProjects.length}</span>
          </div>
        </div>
      </section>

      {errorBanner && <div className="alert-error">{errorBanner}</div>}

      <div className="ieee-tab-bar">
        {WORKSPACE_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`ieee-tab-btn ${activeTab === id ? "active" : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {activeTab === "search" && (
        <IeeeSearchTab
          query={query}
          setQuery={setQuery}
          filters={filters}
          setFilters={setFilters}
          onSearch={handleSearch}
          loading={searchLoading}
          papers={papers}
          searchNotice={searchNotice}
          recentSearches={recentSearches}
          savedExternalIds={savedExternalIds}
          onSavePaper={handleSavePaper}
          onAskAi={(paper) => {
            setFocusedPaper(paper);
            setActiveTab("chat");
          }}
          onFillCitation={(paper) => {
            setCitationForm({
              authors: paper.authors || "",
              title: paper.title || "",
              venue: paper.publicationName || "",
              volume: "",
              issue: "",
              pages: "",
              year: paper.publicationYear ? String(paper.publicationYear) : "",
              doi: paper.doi || ""
            });
            setActiveTab("tools");
          }}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {activeTab === "chat" && (
        <IeeeChatbotTab
          messages={chatMessages}
          mode={chatMode}
          setMode={setChatMode}
          language={language}
          languages={IEEE_LANGUAGES}
          setLanguage={setLanguage}
          loading={chatLoading}
          focusedPaper={focusedPaper}
          onClearFocusedPaper={() => setFocusedPaper(null)}
          onSendMessage={handleSendChat}
          onClearChat={handleClearChat}
        />
      )}

      {activeTab === "pdf" && <IeeePdfTab language={language} mode={chatMode} />}

      {activeTab === "report" && (
        <IeeeReportTab
          form={reportForm}
          setForm={setReportForm}
          onGenerate={handleGenerateReport}
          loading={reportLoading}
          draftMarkdown={reportDraft}
          setDraftMarkdown={setReportDraft}
          savedProjects={savedProjects}
        />
      )}

      {activeTab === "tools" && (
        <IeeeToolsTab
          citationForm={citationForm}
          setCitationForm={setCitationForm}
          citationResult={citationResult}
          onGenerateCitation={handleGenerateCitation}
          comparePapersList={compareList}
          compareTable={compareTable}
          onRemoveComparePaper={(extId) =>
            setCompareList((prev) => prev.filter((p) => p.externalId !== extId))
          }
          onRunCompare={handleRunCompare}
          gapTopic={gapTopic}
          setGapTopic={setGapTopic}
          gapResult={gapResult}
          onFindGaps={handleFindGaps}
          ideasDomain={ideasDomain}
          setIdeasDomain={setIdeasDomain}
          ideasList={ideasList}
          onGenerateIdeas={handleGenerateIdeas}
          onUseIdeaForReport={(idea, domain) => {
            setReportForm({
              title: idea.title || "",
              domain: domain || "AIML",
              problemStatement: idea.problemStatement || "",
              technologies: Array.isArray(idea.technologies)
                ? idea.technologies.join(", ")
                : idea.technologies || "",
              objectives: idea.expectedOutcome || ""
            });
            setActiveTab("report");
          }}
          loadingState={toolsLoading}
        />
      )}

      {/* Saved Research Papers Library */}
      <section className="ieee-glass-card">
        <h3 style={{ margin: "0 0 10px 0", display: "flex", alignItems: "center", gap: 8 }}>
          <Bookmark size={18} />
          <span>Saved Research Papers ({savedPapers.length})</span>
        </h3>

        {savedPapers.length === 0 ? (
          <div className="empty-state-box">
            No saved papers yet. Search above and click <strong>Save Paper</strong> to store references in MySQL.
          </div>
        ) : (
          <div className="ieee-paper-grid">
            {savedPapers.map((paper) => (
              <div key={paper.paperId} className="ieee-paper-card">
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                    <span className={paper.isDemo ? "ieee-badge-demo" : "ieee-badge-live"}>
                      {paper.isDemo ? "DEMO DATA" : "IEEE LIVE"}
                    </span>
                    <span className="muted-text" style={{ fontSize: "0.78rem" }}>
                      {paper.publicationYear || "N/A"}
                    </span>
                  </div>
                  <h4 style={{ margin: "0 0 4px 0" }}>{paper.title}</h4>
                  <p className="muted-text" style={{ margin: "0 0 6px 0", fontSize: "0.82rem" }}>
                    {paper.authors} • {paper.publicationName}
                  </p>
                </div>

                <div className="preset-row" style={{ marginBottom: 0 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setFocusedPaper(paper);
                      setActiveTab("chat");
                    }}
                  >
                    Ask AI
                  </button>
                  <button
                    type="button"
                    className={compareIds.has(paper.externalId) ? "btn-primary" : "btn-secondary"}
                    onClick={() => handleToggleCompare(paper)}
                  >
                    {compareIds.has(paper.externalId) ? "Comparing" : "Compare"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleDeleteSaved(paper.paperId)}
                    title="Remove saved paper"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default IeeeResearch;
