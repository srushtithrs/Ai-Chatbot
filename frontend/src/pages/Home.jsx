import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  BookOpen,
  Brain,
  Calendar,
  PlayCircle,
  Rocket,
  Sparkles,
  Star,
  X
} from "lucide-react";
import mascotImg from "../assets/edubot-mascot.jpg";
import { FEATURE_ITEMS } from "../data/features";

function Home() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="home-wrapper">
      <section className="hero-showcase">
        <div className="hero-left">
          <span className="badge">
            <Sparkles size={14} />
            <span>AI-Powered Learning</span>
          </span>

          <h1 className="hero-title">
            Your Personal
            <br />
            <span className="hero-gradient-text">AI Academic</span>
            <br />
            Companion
          </h1>

          <p className="hero-subtitle">
            Not just a simple chat box — teach subjects, analyze PDFs, debug code, solve maths & image problems, practice exams, and track weak areas.
          </p>

          <div className="hero-mode-pills">
            {[
              { id: "learn", label: "Learn Mode" },
              { id: "exam", label: "Exam Mode" },
              { id: "coding", label: "Coding Mode" },
              { id: "maths", label: "Maths Mode" },
              { id: "research", label: "Research Mode" },
              { id: "language", label: "Language Mode" },
              { id: "socratic", label: "Socratic Hints" }
            ].map((m) => (
              <Link
                key={m.id}
                to={`/chatbot?mode=${m.id}`}
                className="suggestion-chip"
              >
                {m.label}
              </Link>
            ))}
          </div>

          <div className="hero-actions">
            <Link to="/chatbot" className="btn-hero-primary">
              <Rocket size={17} />
              <span>Open AI Companion →</span>
            </Link>
            <Link to="/learning-memory" className="btn-hero-secondary">
              <Brain size={17} />
              <span>AI Learning Memory</span>
            </Link>
            <button
              type="button"
              className="btn-hero-secondary"
              onClick={() => setDemoOpen(true)}
            >
              <PlayCircle size={17} />
              <span>Watch Demo</span>
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-mascot-glow" aria-hidden="true" />
          <img
            src={mascotImg}
            alt="EduBot AI robot mascot reading an interactive holographic book"
            className="hero-mascot-img"
          />
        </div>
      </section>

      <section className="home-features-section">
        <div className="features-menu-panel">
          <div className="mega-grid">
            {FEATURE_ITEMS.map(({ title, subtitle, to, icon: Icon, colorClass }) => (
              <Link key={to} to={to} className="mega-card menu-page-card">
                <div className={`mega-icon-tile ${colorClass}`}>
                  <Icon size={22} color="#ffffff" />
                </div>
                <div className="mega-card-text">
                  <span className="mega-card-title">{title}</span>
                  <span className="mega-card-sub">{subtitle}</span>
                </div>
              </Link>
            ))}
          </div>

          <Link to="/features" className="mega-footer">
            <Star size={16} fill="#facc15" color="#facc15" />
            <span>Explore All Features →</span>
          </Link>
        </div>
      </section>

      {demoOpen && (
        <div className="demo-modal-backdrop" onClick={() => setDemoOpen(false)}>
          <div
            className="card demo-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="demo-modal-header">
              <div>
                <h3>EduBot AI Walkthrough</h3>
                <p className="muted-text">
                  Jump straight into any AI-powered study module.
                </p>
              </div>
              <button
                type="button"
                className="bell-btn"
                onClick={() => setDemoOpen(false)}
                aria-label="Close demo"
              >
                <X size={20} />
              </button>
            </div>

            <div className="demo-steps-grid">
              <Link to="/chatbot" className="mega-card" onClick={() => setDemoOpen(false)}>
                <div className="mega-icon-tile tile-blue">
                  <Bot size={20} color="#fff" />
                </div>
                <div className="mega-card-text">
                  <span className="mega-card-title">1. Ask the AI Tutor</span>
                  <span className="mega-card-sub">Switch between Simple, Detailed, Beginner & Exam modes.</span>
                </div>
              </Link>

              <Link to="/notes" className="mega-card" onClick={() => setDemoOpen(false)}>
                <div className="mega-icon-tile tile-green">
                  <BookOpen size={20} color="#fff" />
                </div>
                <div className="mega-card-text">
                  <span className="mega-card-title">2. Generate Smart Notes</span>
                  <span className="mega-card-sub">Create structured Markdown summaries in seconds.</span>
                </div>
              </Link>

              <Link to="/quiz" className="mega-card" onClick={() => setDemoOpen(false)}>
                <div className="mega-icon-tile tile-purple">
                  <Brain size={20} color="#fff" />
                </div>
                <div className="mega-card-text">
                  <span className="mega-card-title">3. Practice with AI Quizzes</span>
                  <span className="mega-card-sub">Test yourself on any topic with instant answers.</span>
                </div>
              </Link>

              <Link to="/planner" className="mega-card" onClick={() => setDemoOpen(false)}>
                <div className="mega-icon-tile tile-orange">
                  <Calendar size={20} color="#fff" />
                </div>
                <div className="mega-card-text">
                  <span className="mega-card-title">4. Plan Your Schedule</span>
                  <span className="mega-card-sub">Track subjects, due dates, and completed tasks.</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
