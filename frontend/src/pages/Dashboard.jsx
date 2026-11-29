import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Trophy
} from "lucide-react";

const weeklyProgress = [
  { day: "Mon", hours: 2.5, goal: 3.0 },
  { day: "Tue", hours: 3.0, goal: 3.0 },
  { day: "Wed", hours: 1.5, goal: 3.0 },
  { day: "Thu", hours: 3.5, goal: 3.0 },
  { day: "Fri", hours: 2.0, goal: 3.0 },
  { day: "Sat", hours: 4.0, goal: 3.0 },
  { day: "Sun", hours: 2.5, goal: 3.0 }
];

const quizTrend = [
  { quiz: "SQL Joins", score: 72 },
  { quiz: "Python Loops", score: 80 },
  { quiz: "Java OOP", score: 88 },
  { quiz: "DBMS Norm.", score: 95 }
];

const subjectDistribution = [
  { subject: "DBMS & SQL", hours: 5.5, color: "#38bdf8" },
  { subject: "Python", hours: 4.5, color: "#6366f1" },
  { subject: "Java", hours: 3.5, color: "#a855f7" },
  { subject: "Maths", hours: 3.0, color: "#22c55e" },
  { subject: "DSA", hours: 2.5, color: "#f59e0b" }
];

const recentActivity = [
  {
    module: "AI Quiz Generator",
    detail: "Completed DBMS Normalization MCQ set (95%)",
    time: "Today, 5:45 PM",
    to: "/quiz"
  },
  {
    module: "AI Flashcards",
    detail: "Reviewed 18 cards in Python & Data Structures",
    time: "Today, 4:10 PM",
    to: "/flashcards"
  },
  {
    module: "Notes Generator",
    detail: "Created exam revision notes for SQL Joins",
    time: "Yesterday",
    to: "/notes"
  },
  {
    module: "Coding Assistant",
    detail: "Debugged recursive binary search in Java",
    time: "2 days ago",
    to: "/coding-assistant"
  }
];

const upcomingDeadlines = [
  { task: "Revise DBMS Normalization (1NF–BCNF)", subject: "DBMS", due: "Tomorrow", status: "In Progress" },
  { task: "Solve 5 Python Recursion Problems", subject: "Python", due: "Dec 02", status: "Completed" },
  { task: "Differentiation & Matrix Practice Set", subject: "Maths", due: "Dec 04", status: "Pending" }
];

function Dashboard() {
  const storedUser = localStorage.getItem("edubot_student");
  const student = storedUser ? JSON.parse(storedUser) : null;

  const stats = [
    { label: "Study Streak", value: "5 Days", icon: Flame, color: "#f59e0b" },
    { label: "Weekly Study Hours", value: "19.0 hrs", icon: Clock, color: "#38bdf8" },
    { label: "Topics Mastered", value: "12", icon: BookOpen, color: "#22c55e" },
    { label: "Quiz Avg Score", value: "84%", icon: Trophy, color: "#a855f7" },
    { label: "Tasks Completed", value: "9 / 12", icon: CheckCircle2, color: "#60a5fa" },
    { label: "Flashcards Reviewed", value: "48 Cards", icon: Layers, color: "#ec4899" }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Student Performance Dashboard</h2>
        <p className="muted-text">
          {student?.name ? `Welcome back, ${student.name}. ` : ""}
          Detailed overview of your study hours, quiz progress, subject focus, and upcoming tasks.
        </p>
      </div>

      {/* 6 KPI Cards */}
      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card stat-card">
            <Icon size={22} color={color} />
            <div>
              <div className="stat-value">{value}</div>
              <div className="muted-text">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Graphs Row */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Weekly Study Hours vs Daily Goal</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Blue: logged study hours • Purple: 3.0 hr daily target
          </p>
          <div style={{ width: "100%", height: 265 }}>
            <ResponsiveContainer>
              <BarChart data={weeklyProgress}>
                <XAxis dataKey="day" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "8px",
                    color: "var(--text-primary)"
                  }}
                />
                <Bar dataKey="hours" name="Hours Studied" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="goal" name="Daily Goal" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h3>Quiz Score Progression (%)</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Steady improvement across your last 4 practice quizzes
          </p>
          <div style={{ width: "100%", height: 265 }}>
            <ResponsiveContainer>
              <AreaChart data={quizTrend}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="quiz" stroke="var(--text-muted)" />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "8px",
                    color: "var(--text-primary)"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Score (%)"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#scoreFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject Breakdown + Recent Activity */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Subject Study Distribution (Hours)</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Time invested across your active subjects this week
          </p>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={subjectDistribution}
                  dataKey="hours"
                  nameKey="subject"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {subjectDistribution.map((item) => (
                    <Cell key={item.subject} fill={item.color} />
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
            {subjectDistribution.map((item) => (
              <span key={item.subject} className="legend-pill">
                <span className="legend-dot" style={{ background: item.color }} />
                <span>{item.subject} ({item.hours}h)</span>
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Recent Learning Activity</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Jump back into your latest sessions
          </p>
          <div className="activity-list">
            {recentActivity.map((item) => (
              <Link key={item.detail} to={item.to} className="activity-row">
                <div>
                  <div className="activity-title">{item.module}</div>
                  <div className="muted-text" style={{ fontSize: "0.84rem", margin: 0 }}>
                    {item.detail}
                  </div>
                </div>
                <span className="activity-time">{item.time}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Deadlines & Study Recommendations */}
      <div className="card">
        <div className="dashboard-section-header">
          <div>
            <h3>Upcoming Study Deadlines</h3>
            <p className="muted-text">Stay on track with your planner tasks</p>
          </div>
          <Link to="/planner" className="btn-secondary">
            <Calendar size={16} />
            <span>Open Planner</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="activity-list" style={{ marginTop: 14 }}>
          {upcomingDeadlines.map((row) => (
            <div key={row.task} className="activity-row">
              <div>
                <div className="activity-title">{row.task}</div>
                <div className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                  Subject: {row.subject} • Due: {row.due}
                </div>
              </div>
              <span className="col-badge">{row.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
