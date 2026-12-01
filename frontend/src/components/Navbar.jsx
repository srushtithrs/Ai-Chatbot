import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  Cpu,
  Database,
  Flame,
  Home,
  Info,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Microscope,
  Palette,
  Sparkles,
  TrendingUp,
  User,
  X
} from "lucide-react";
import { FEATURE_ITEMS } from "../data/features";
import { applyTheme, getSavedTheme, THEME_OPTIONS } from "../data/themes";

const PRIMARY_ITEMS = [
  {
    title: "AI Academic Companion",
    subtitle: "Main AI tutor, PDF & voice",
    badge: "Main",
    to: "/chatbot",
    icon: MessageSquare,
    colorClass: "tile-blue"
  },
  {
    title: "Home Overview",
    subtitle: "Landing & quick launch",
    to: "/",
    icon: Home,
    colorClass: "tile-teal",
    end: true
  },
  {
    title: "IEEE Research Assistant",
    subtitle: "Papers, PDFs, citations & AI",
    badge: "NEW",
    to: "/ieee-research",
    icon: Microscope,
    colorClass: "tile-sapphire"
  },
  {
    title: "AI Learning Memory",
    subtitle: "Weak topics, planner & stats",
    badge: "New",
    to: "/learning-memory",
    icon: Brain,
    colorClass: "tile-violet"
  },
  {
    title: "All Features & Graphs",
    subtitle: "Explore 13 tools + usage",
    badge: "13",
    to: "/features",
    icon: LayoutGrid,
    colorClass: "tile-amber"
  },
  {
    title: "AI Chatbot Analytics",
    subtitle: "Usage, categories & ratings",
    badge: "New",
    to: "/chatbot-analytics",
    icon: BarChart3,
    colorClass: "tile-rose"
  },
  {
    title: "Performance",
    subtitle: "Study hours & quiz trends",
    badge: "Live",
    to: "/dashboard",
    icon: TrendingUp,
    colorClass: "tile-royal"
  }
];

const EXTRA_INFO_ITEMS = [
  {
    title: "Resources & Guides",
    subtitle: "Cheatsheets & exam tips",
    badge: "Docs",
    to: "/resources",
    icon: BookOpen,
    colorClass: "tile-coral"
  },
  {
    title: "Student Profile",
    subtitle: "Account & login details",
    to: "/profile",
    icon: User,
    colorClass: "tile-fuchsia"
  },
  {
    title: "About EduBot AI",
    subtitle: "Architecture & tech stack",
    to: "/about",
    icon: Info,
    colorClass: "tile-gold"
  },
  {
    title: "Contact & Support",
    subtitle: "Send feedback or help",
    to: "/contact",
    icon: Mail,
    colorClass: "tile-crimson"
  }
];

const NOTIFICATIONS = [
  "New: Menu & Dashboard now include interactive progress graphs.",
  "Quiz Generator includes built-in practice sets for Python, SQL, Java & Maths.",
  "MySQL (edubot_ai) & Supabase project connections are active."
];

function Navbar() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState(getSavedTheme);

  const handleThemeChange = (themeId) => {
    setActiveTheme(applyTheme(themeId));
  };

  const storedUser = localStorage.getItem("edubot_student");
  const student = storedUser ? JSON.parse(storedUser) : null;

  const aiTools = FEATURE_ITEMS.filter((item) => item.category === "AI Tutors");
  const studyAndPractice = FEATURE_ITEMS.filter(
    (item) =>
      item.category !== "AI Tutors" &&
      item.to !== "/dashboard" &&
      item.to !== "/learning-memory" &&
      item.to !== "/ieee-research"
  );

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("edubot_token");
    localStorage.removeItem("edubot_student");
    closeMobile();
    navigate("/login");
  };

  const renderLink = ({ title, subtitle, badge, to, icon: Icon, end, colorClass }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={closeMobile}
      className={({ isActive }) =>
        `col-nav-item ${isActive ? "active" : ""}`
      }
    >
      <div className={`col-nav-icon ${colorClass || "tile-slate"}`}>
        <Icon size={17} color="#ffffff" />
      </div>
      <div className="col-nav-text">
        <div className="col-nav-top">
          <span className="col-nav-title">{title}</span>
          {badge && <span className="col-badge">{badge}</span>}
        </div>
        <span className="col-nav-sub">{subtitle}</span>
      </div>
    </NavLink>
  );

  return (
    <>
      <div className="mobile-top-bar">
        <Link to="/" className="brand-block" onClick={closeMobile}>
          <span className="brand-title">
            EduBot <span className="brand-ai">AI</span>
          </span>
        </Link>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <aside
        className={`sidebar-column ${mobileOpen ? "mobile-open" : ""}`}
        aria-label="Primary Column Navigation"
      >
        <Link to="/" className="brand-block sidebar-brand" onClick={closeMobile}>
          <div className="brand-logo-wrap" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
              <defs>
                <linearGradient id="eduGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38bdf8" />
                  <stop offset="0.55" stopColor="#6366f1" />
                  <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <circle cx="20" cy="20" r="17" stroke="url(#eduGrad)" strokeWidth="1.5" strokeOpacity="0.45" />
              <path d="M20 7L8 12.5L20 18L32 12.5L20 7Z" fill="url(#eduGrad)" />
              <path d="M12.5 15.5V21C12.5 23.2 15.8 25 20 25C24.2 25 27.5 23.2 27.5 21V15.5" stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M10 27.5C13.5 26 17 26.8 20 29C23 26.8 26.5 26 30 27.5V33C26.5 31.5 23 32.3 20 34.5C17 32.3 13.5 31.5 10 33V27.5Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">
              EduBot <span className="brand-ai">AI</span>
            </span>
            <span className="brand-subtitle">Learn • Practice • Grow</span>
          </div>
        </Link>

        {/* Student Info Card */}
        <div className="sidebar-student-card">
          <Link to="/profile" className="student-card-main" onClick={closeMobile}>
            <div className="avatar-circle">
              {student?.name ? (
                <span>{student.name.charAt(0).toUpperCase()}</span>
              ) : (
                <User size={18} />
              )}
            </div>
            <div className="student-card-info">
              <span className="student-card-name">
                {student?.name || "Student"}
              </span>
              <span className="student-card-meta">
                {student?.username
                  ? `@${student.username}`
                  : student?.email || student?.phone || "Active Learner"}
              </span>
            </div>
          </Link>

          <button
            type="button"
            className="bell-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Toggle notifications"
          >
            <Bell size={18} />
            <span className="notif-badge">{NOTIFICATIONS.length}</span>
          </button>
        </div>

        {/* Weekly Study Goal Progress Info */}
        <div className="sidebar-goal-card">
          <div className="goal-top-row">
            <span className="goal-label">
              <Flame size={14} color="#f59e0b" />
              <span>Weekly Study Goal</span>
            </span>
            <span className="goal-value">19.0 / 22h (86%)</span>
          </div>
          <div className="goal-progress-track">
            <div className="goal-progress-fill" style={{ width: "86%" }} />
          </div>
          <span className="goal-subtext">5-day streak • Next focus: DBMS & Python</span>
        </div>

        {notifOpen && (
          <div className="sidebar-notif-panel">
            <div className="sidebar-notif-title">Updates & Alerts</div>
            {NOTIFICATIONS.map((note, idx) => (
              <div key={idx} className="notif-row">
                {note}
              </div>
            ))}
          </div>
        )}

        <div className="sidebar-group">
          <div className="sidebar-group-label">Overview</div>
          {PRIMARY_ITEMS.map(renderLink)}
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-label">AI Learning Tools</div>
          {aiTools.map(renderLink)}
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-label">Practice & Planning</div>
          {studyAndPractice.map(renderLink)}
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-label">Resources & Info</div>
          {EXTRA_INFO_ITEMS.map(renderLink)}
        </div>

        {/* Background Colour Options */}
        <div className="sidebar-theme-box">
          <div className="info-box-heading">
            <Palette size={14} color="var(--accent-primary)" />
            <span>Colour Theme</span>
          </div>
          <div className="sidebar-theme-grid">
            {THEME_OPTIONS.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-pill-btn ${activeTheme === theme.id ? "active" : ""}`}
                onClick={() => handleThemeChange(theme.id)}
                title={theme.name}
              >
                <span
                  className="theme-dot"
                  style={{
                    background: `linear-gradient(135deg, ${theme.preview} 50%, ${theme.accent} 100%)`
                  }}
                />
                <span>{theme.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-info-box">
          <div className="info-box-heading">
            <Sparkles size={14} color="#38bdf8" />
            <span>Workspace Info</span>
          </div>
          <div className="info-box-row">
            <Cpu size={13} color="#a855f7" />
            <span>AI Model: Gemini 2.5 Flash</span>
          </div>
          <div className="info-box-row">
            <Database size={13} color="#22c55e" />
            <span>DB: MySQL + Supabase</span>
          </div>
          <p className="info-box-tip">
            12 learning modules active. Visit AI Learning Memory or Performance to inspect your progress.
          </p>
        </div>

        <button
          type="button"
          className="col-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}

export default Navbar;
