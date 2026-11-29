import { useState } from "react";
import { Link } from "react-router-dom";
import { Languages, Palette, User } from "lucide-react";
import { applyTheme, getSavedTheme, THEME_OPTIONS } from "../data/themes";
import { getSavedLanguage, LANGUAGE_OPTIONS, saveLocalLanguage } from "../data/languages";
import { updateLanguagePreference } from "../services/api";

function Profile() {
  const storedUser = localStorage.getItem("edubot_student");
  const student = storedUser ? JSON.parse(storedUser) : null;
  const [activeTheme, setActiveTheme] = useState(getSavedTheme);
  const [preferredLang, setPreferredLang] = useState(getSavedLanguage);
  const [langStatus, setLangStatus] = useState("");

  const handleThemeSelect = (id) => {
    setActiveTheme(applyTheme(id));
  };

  const handleLanguageSelect = async (langId) => {
    setPreferredLang(langId);
    saveLocalLanguage(langId);
    setLangStatus("Language preference saved locally.");
    if (localStorage.getItem("edubot_token")) {
      try {
        await updateLanguagePreference(langId);
        setLangStatus("Language preference saved to database.");
      } catch {
        setLangStatus("Saved locally (database sync unavailable).");
      }
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Student Profile</h2>
        <p className="muted-text">Manage your EduBot AI account, language preference, and appearance</p>
      </div>

      <div className="card profile-card">
        <div className="profile-avatar">
          <User size={36} color="var(--accent-primary)" />
        </div>
        {student ? (
          <div>
            <h3>{student.name}</h3>
            {student.username && <p className="muted-text">@{student.username}</p>}
            {student.email && <p className="muted-text">{student.email}</p>}
            {student.phone && <p className="muted-text">{student.phone}</p>}
          </div>
        ) : (
          <div>
            <h3>Guest Student</h3>
            <p className="muted-text">
              Log in or create an account to save your profile and study history.
            </p>
            <Link to="/login" className="btn-primary" style={{ marginTop: 12 }}>
              Go to Login / Signup
            </Link>
          </div>
        )}
      </div>

      <div className="card">
        <div className="dashboard-section-header" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Languages size={19} color="var(--accent-primary)" />
              <span>Preferred Learning Language</span>
            </h3>
            <p className="muted-text">
              Used as the default language across AI Chatbot, Notes, Quiz, Coding & Maths
            </p>
          </div>
        </div>

        <div className="theme-grid-cards">
          {LANGUAGE_OPTIONS.map((lang) => (
            <button
              key={lang.id}
              type="button"
              className={`theme-choice-btn ${preferredLang === lang.id ? "active" : ""}`}
              onClick={() => handleLanguageSelect(lang.id)}
            >
              <span className="col-badge">{lang.native}</span>
              <span>{lang.label}</span>
            </button>
          ))}
        </div>

        {langStatus && <div className="alert-info">{langStatus}</div>}
      </div>

      <div className="card">
        <div className="dashboard-section-header" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Palette size={19} color="var(--accent-primary)" />
              <span>Background Colour & Theme</span>
            </h3>
            <p className="muted-text">
              Choose any light or dark colour palette for EduBot AI
            </p>
          </div>
        </div>

        <div className="theme-grid-cards">
          {THEME_OPTIONS.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-choice-btn ${activeTheme === theme.id ? "active" : ""}`}
              onClick={() => handleThemeSelect(theme.id)}
            >
              <span
                className="theme-swatch-lg"
                style={{
                  background: `linear-gradient(135deg, ${theme.preview} 55%, ${theme.accent} 100%)`
                }}
              />
              <span>{theme.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Profile;
