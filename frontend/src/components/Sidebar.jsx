import { NavLink } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  Brain,
  MessageSquare,
  Microscope,
  FileText,
  HelpCircle,
  Calendar,
  User
} from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: Home, colorClass: "tile-teal" },
  { to: "/ieee-research", label: "IEEE Research Assistant", icon: Microscope, colorClass: "tile-sapphire" },
  { to: "/learning-memory", label: "AI Learning Memory", icon: Brain, colorClass: "tile-violet" },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, colorClass: "tile-royal" },
  { to: "/chatbot", label: "AI Chatbot", icon: MessageSquare, colorClass: "tile-blue" },
  { to: "/notes", label: "Notes Generator", icon: FileText, colorClass: "tile-green" },
  { to: "/quiz", label: "Quiz Generator", icon: HelpCircle, colorClass: "tile-purple" },
  { to: "/planner", label: "Study Planner", icon: Calendar, colorClass: "tile-orange" },
  { to: "/profile", label: "Profile", icon: User, colorClass: "tile-fuchsia" }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-section-label">Learning Modules</div>
      <nav className="sidebar-nav">
        {navItems.map(({ to, label, icon: Icon, colorClass }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className={`col-nav-icon ${colorClass}`}>
              <Icon size={16} color="#ffffff" />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
