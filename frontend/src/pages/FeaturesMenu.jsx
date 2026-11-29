import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  BookOpen,
  Clock,
  Compass,
  Layers,
  Lightbulb,
  Search,
  Sparkles,
  Star,
  Target,
  Zap
} from "lucide-react";
import { FEATURE_ITEMS } from "../data/features";

const CATEGORY_COLORS = {
  "AI Tutors": "#38bdf8",
  Study: "#22c55e",
  Practice: "#a855f7"
};

const LEARNING_METHODS = [
  {
    icon: Lightbulb,
    title: "Feynman Technique",
    tools: "AI Chatbot + Notes Generator",
    summary:
      "Ask EduBot AI to explain a concept in Beginner mode, then summarize it in simple language to expose any hidden gaps."
  },
  {
    icon: Target,
    title: "Active Recall Testing",
    tools: "Quiz Generator + Flashcards",
    summary:
      "Testing yourself right after studying builds far stronger exam recall than passively re-reading textbooks."
  },
  {
    icon: Clock,
    title: "Spaced & Focused Study",
    tools: "Study Planner + Performance",
    summary:
      "Split revision into focused 25–45 minute sessions spread across the week rather than cramming before exams."
  },
  {
    icon: Compass,
    title: "Step-by-Step Mastery",
    tools: "Coding Assistant + Maths Solver",
    summary:
      "Trace every algorithm dry-run and mathematical derivation line by line so you understand why each step works."
  }
];

const WORKFLOW_STEPS = [
  { step: "1", title: "Ask & Understand", desc: "Clarify concepts in AI Chatbot or PDF Assistant", to: "/chatbot" },
  { step: "2", title: "Summarize", desc: "Generate clean Markdown sheets in Notes Generator", to: "/notes" },
  { step: "3", title: "Test Yourself", desc: "Practice MCQs in Quiz Generator & flip Flashcards", to: "/quiz" },
  { step: "4", title: "Track Progress", desc: "Review hours, scores & tasks in Performance", to: "/dashboard" }
];

function FeaturesMenu() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = ["All", "AI Tutors", "Study", "Practice"];

  const visibleFeatures = FEATURE_ITEMS.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.bestTip.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const usageChartData = FEATURE_ITEMS.map((item) => ({
    name: item.title.replace(" Generator", "").replace(" Assistant", ""),
    sessions: item.sessions,
    minutes: item.avgMinutes
  }));

  const categoryBreakdown = ["AI Tutors", "Study", "Practice"].map((cat) => {
    const matching = FEATURE_ITEMS.filter((i) => i.category === cat);
    const totalSessions = matching.reduce((sum, i) => sum + i.sessions, 0);
    return {
      name: cat,
      value: totalSessions,
      color: CATEGORY_COLORS[cat]
    };
  });

  const totalSessions = FEATURE_ITEMS.reduce((sum, i) => sum + i.sessions, 0);
  const avgDuration = Math.round(
    FEATURE_ITEMS.reduce((sum, i) => sum + i.avgMinutes, 0) / FEATURE_ITEMS.length
  );

  return (
    <div className="page-container">
      <div className="menu-page-header">
        <div>
          <span className="badge">
            <Sparkles size={14} />
            <span>Learning Suite & Study Knowledge</span>
          </span>
          <h2>Explore All EduBot AI Features</h2>
          <p className="muted-text">
            Browse every module, read study tips and sample prompts, follow a proven 4-step workflow, and inspect usage analytics.
          </p>
        </div>

        <div className="stats-grid">
          <div className="card stat-card">
            <Layers size={22} color="#38bdf8" />
            <div>
              <div className="stat-value">{FEATURE_ITEMS.length} Modules</div>
              <div className="muted-text">Across 3 Learning Categories</div>
            </div>
          </div>
          <div className="card stat-card">
            <Zap size={22} color="#a855f7" />
            <div>
              <div className="stat-value">{totalSessions} Sessions</div>
              <div className="muted-text">Total Tool Interactions</div>
            </div>
          </div>
          <div className="card stat-card">
            <Clock size={22} color="#22c55e" />
            <div>
              <div className="stat-value">{avgDuration} min</div>
              <div className="muted-text">Average Session Length</div>
            </div>
          </div>
        </div>

        <div className="menu-controls">
          <div className="menu-search-box">
            <Search size={16} color="#9caac2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, study tips, or topics..."
            />
          </div>

          <div className="menu-filter-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid with Detailed Information & Study Tips */}
      <div className="features-menu-panel">
        <div className="mega-grid">
          {visibleFeatures.map(
            ({
              title,
              subtitle,
              description,
              bestTip,
              examplePrompt,
              recommendedFor,
              sessions,
              avgMinutes,
              to,
              icon: Icon,
              colorClass
            }) => (
              <Link key={to} to={to} className="mega-card menu-page-card menu-card-detailed">
                <div className="menu-card-top">
                  <div className={`mega-icon-tile ${colorClass}`}>
                    <Icon size={22} color="#ffffff" />
                  </div>
                  <div className="mega-card-text">
                    <span className="mega-card-title">{title}</span>
                    <span className="mega-card-sub">{subtitle}</span>
                  </div>
                </div>
                <p className="menu-card-desc">{description}</p>
                <div className="menu-card-knowledge">
                  <div>
                    <strong>Tip:</strong> {bestTip}
                  </div>
                  <div>
                    <strong>Try:</strong> <em>“{examplePrompt}”</em>
                  </div>
                </div>
                <div className="menu-card-meta-row">
                  <span className="col-badge">{recommendedFor}</span>
                  <span className="muted-text" style={{ fontSize: "0.75rem", margin: 0 }}>
                    {sessions} sessions • ~{avgMinutes}m
                  </span>
                </div>
              </Link>
            )
          )}
        </div>

        <Link to="/chatbot" className="mega-footer">
          <Star size={16} fill="#facc15" color="#facc15" />
          <span>Start Learning with AI Chatbot →</span>
        </Link>
      </div>

      {/* Recommended 4-Step Learning Workflow */}
      <div className="card">
        <div className="dashboard-section-header">
          <div>
            <h3>Recommended 4-Step Study Workflow</h3>
            <p className="muted-text">
              Combine EduBot AI features in order for better understanding and exam retention
            </p>
          </div>
          <Link to="/resources" className="btn-secondary">
            <BookOpen size={16} />
            <span>Study Guides</span>
          </Link>
        </div>

        <div className="workflow-grid">
          {WORKFLOW_STEPS.map((item) => (
            <Link key={item.step} to={item.to} className="workflow-card">
              <span className="workflow-step-num">Step {item.step}</span>
              <strong>{item.title}</strong>
              <span className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                {item.desc}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Proven Study Knowledge & Methods */}
      <div className="feature-grid">
        {LEARNING_METHODS.map(({ icon: Icon, title, tools, summary }) => (
          <div key={title} className="card feature-card">
            <Icon size={22} color="#38bdf8" />
            <h3>{title}</h3>
            <span className="col-badge" style={{ alignSelf: "flex-start" }}>{tools}</span>
            <p>{summary}</p>
          </div>
        ))}
      </div>

      {/* Graphs Related to the Menu Modules */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Menu Module Usage (Sessions)</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Most active tools across the EduBot AI menu
          </p>
          <div style={{ width: "100%", height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={usageChartData}>
                <XAxis
                  dataKey="name"
                  stroke="var(--text-muted)"
                  tick={{ fontSize: 11 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={56}
                />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "8px",
                    color: "var(--text-primary)"
                  }}
                />
                <Bar dataKey="sessions" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h3>Category Activity Split</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Distribution between AI Tutors, Study & Practice
          </p>
          <div style={{ width: "100%", height: 230 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {categoryBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "8px",
                    color: "var(--text-primary)"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend-row">
            {categoryBreakdown.map((item) => (
              <span key={item.name} className="legend-pill">
                <span className="legend-dot" style={{ background: item.color }} />
                <span>{item.name}: {item.value}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeaturesMenu;
