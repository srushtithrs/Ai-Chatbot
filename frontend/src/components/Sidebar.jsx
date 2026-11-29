import { NavLink } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  MessageSquare,
  FileText,
  HelpCircle,
  Calendar,
  User
} from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chatbot", label: "AI Chatbot", icon: MessageSquare },
  { to: "/notes", label: "Notes Generator", icon: FileText },
  { to: "/quiz", label: "Quiz Generator", icon: HelpCircle },
  { to: "/planner", label: "Study Planner", icon: Calendar },
  { to: "/profile", label: "Profile", icon: User }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-section-label">Learning Modules</div>
      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
