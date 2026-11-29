import { useState } from "react";
import { Link } from "react-router-dom";
import { Palette, User } from "lucide-react";
import { applyTheme, getSavedTheme, THEME_OPTIONS } from "../data/themes";

function Profile() {
  const storedUser = localStorage.getItem("edubot_student");
  const student = storedUser ? JSON.parse(storedUser) : null;
  const [activeTheme, setActiveTheme] = useState(getSavedTheme);

  const handleThemeSelect = (id) => {
    setActiveTheme(applyTheme(id));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Student Profile</h2>
        <p className="muted-text">Manage your EduBot AI account and appearance</p>
      </div>

      <div className="card profile-card">
        <div className="profile-avatar">
          <User size={36} color="#0284c7" />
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
