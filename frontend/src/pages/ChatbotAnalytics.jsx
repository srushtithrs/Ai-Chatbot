import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Bot,
  Clock,
  Flame,
  MessageSquare,
  MessagesSquare,
  Sparkles,
  ThumbsUp,
  Trophy
} from "lucide-react";
import { getChatAnalytics } from "../services/api";

const UNIQUE_CAPABILITIES = [
  { feature: "AI Debate Mode", role: "AI debates academic topics with the student" },
  { feature: "Doubt Clearing Mode", role: "Explains difficult concepts in simple language" },
  { feature: "Exam Preparation Mode", role: "Generates syllabus-aligned practice MCQs" },
  { feature: "Interview Simulator", role: "Conducts mock technical interviews" },
  { feature: "AI Flashcards", role: "Builds active-recall question & answer decks" },
  { feature: "Memory-Based Learning", role: "Remembers study context with student toggle control" },
  { feature: "Socratic Learning", role: "Guides with hints instead of revealing answers immediately" },
  { feature: "Multilingual Tutor", role: "Supports English, Kannada, and Hindi" }
];

function ChatbotAnalytics() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    getChatAnalytics()
      .then((data) => setAnalytics(data))
      .catch(() => {
        setAnalytics({
          summary: {
            questionsAnswered: 1250,
            totalConversations: 184,
            mostUsedMode: "Learn",
            positiveFeedbackPct: 86,
            quizSessions: 320,
            avgResponseTimeSec: 4.2
          },
          questionsByCategory: [
            { category: "Learn", count: 380 },
            { category: "Coding", count: 290 },
            { category: "Maths", count: 220 },
            { category: "Exam Prep", count: 175 },
            { category: "PDF & Research", count: 115 },
            { category: "Language", count: 70 }
          ],
          questionsBySubject: [
            { subject: "DBMS & SQL", count: 340, color: "#0ea5e9" },
            { subject: "Python", count: 310, color: "#6366f1" },
            { subject: "Java & C", count: 240, color: "#a855f7" },
            { subject: "Mathematics", count: 220, color: "#22c55e" },
            { subject: "English & Comm.", count: 140, color: "#f59e0b" }
          ],
          usageOver7Days: [
            { day: "Mon", questions: 145 },
            { day: "Tue", questions: 178 },
            { day: "Wed", questions: 162 },
            { day: "Thu", questions: 210 },
            { day: "Fri", questions: 195 },
            { day: "Sat", questions: 204 },
            { day: "Sun", questions: 156 }
          ],
          studentSatisfaction: [
            { name: "Very Helpful", value: 86, color: "#22c55e" },
            { name: "Clear & Useful", value: 10, color: "#38bdf8" },
            { name: "Needs Follow-up", value: 4, color: "#f59e0b" }
          ],
          learningProgress: [
            { week: "Week 1", mastery: 58 },
            { week: "Week 2", mastery: 66 },
            { week: "Week 3", mastery: 75 },
            { week: "Week 4", mastery: 84 }
          ]
        });
      });
  }, []);

  if (!analytics) {
    return (
      <div className="page-container">
        <p className="muted-text">Loading AI Chatbot analytics...</p>
      </div>
    );
  }

  const {
    summary,
    questionsByCategory,
    questionsBySubject = [],
    usageOver7Days,
    studentSatisfaction,
    learningProgress = []
  } = analytics;

  const kpis = [
    {
      label: "Total Questions Asked",
      value: summary.questionsAnswered.toLocaleString(),
      icon: MessageSquare,
      color: "#0ea5e9"
    },
    {
      label: "Total Conversations",
      value: (summary.totalConversations || 184).toLocaleString(),
      icon: MessagesSquare,
      color: "#6366f1"
    },
    {
      label: "Most-Used Mode",
      value: summary.mostUsedMode || "Learn",
      icon: Flame,
      color: "#ec4899"
    },
    {
      label: "Positive Feedback",
      value: `${summary.positiveFeedbackPct}%`,
      icon: ThumbsUp,
      color: "#22c55e"
    },
    {
      label: "Quiz Sessions",
      value: summary.quizSessions.toLocaleString(),
      icon: Trophy,
      color: "#8b5cf6"
    },
    {
      label: "Average Response Time",
      value: `${summary.avgResponseTimeSec}s`,
      icon: Clock,
      color: "#f59e0b"
    }
  ];

  const tooltipStyle = {
    backgroundColor: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "8px",
    color: "var(--text-primary)"
  };

  return (
    <div className="page-container">
      <div className="dashboard-section-header">
        <div>
          <span className="badge">
            <Sparkles size={14} />
            <span>AI Academic Companion Metrics</span>
          </span>
          <h2 style={{ margin: "10px 0 4px" }}>AI Chatbot Dashboard & Analytics</h2>
          <p className="muted-text">
            Sample baseline figures updated live as students ask questions, switch modes, and rate answers.
          </p>
        </div>

        <Link to="/chatbot" className="btn-primary">
          <Bot size={17} />
          <span>Open AI Companion</span>
        </Link>
      </div>

      {/* 6 KPI Cards */}
      <div className="stats-grid">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card stat-card">
            <Icon size={22} color={color} />
            <div>
              <div className="stat-value">{value}</div>
              <div className="muted-text">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Usage Bar Chart & Daily Activity Area Chart */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Questions by Category (Bar Chart)</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Breakdown across Learn, Coding, Maths, Exam Prep, Research & Language
          </p>
          <div style={{ width: "100%", height: 265 }}>
            <ResponsiveContainer>
              <BarChart data={questionsByCategory}>
                <XAxis dataKey="category" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Questions" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <h3>Daily Chatbot Activity (7 Days)</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Daily student questions answered by EduBot AI
          </p>
          <div style={{ width: "100%", height: 265 }}>
            <ResponsiveContainer>
              <AreaChart data={usageOver7Days}>
                <defs>
                  <linearGradient id="chatUsageFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="questions"
                  name="Questions"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#chatUsageFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Questions by Subject Pie Chart & Learning Progress Line Chart */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Questions by Subject (Pie Chart)</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Share of student questions across core academic subjects
          </p>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={questionsBySubject}
                  dataKey="count"
                  nameKey="subject"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {questionsBySubject.map((item) => (
                    <Cell key={item.subject} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend-row">
            {questionsBySubject.map((item) => (
              <span key={item.subject} className="legend-pill">
                <span className="legend-dot" style={{ background: item.color }} />
                <span>{item.subject}: {item.count}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <h3>Learning Progress Chart (%)</h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Weekly mastery improvement from AI tutoring & quizzes
          </p>
          <div style={{ width: "100%", height: 250 }}>
            <ResponsiveContainer>
              <LineChart data={learningProgress}>
                <XAxis dataKey="week" stroke="var(--text-muted)" />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="mastery"
                  name="Mastery (%)"
                  stroke="#22c55e"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Student Satisfaction & Capabilities */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Student Satisfaction Graph (%)</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Feedback submitted directly on chatbot responses
          </p>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={studentSatisfaction}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {studentSatisfaction.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend-row">
            {studentSatisfaction.map((item) => (
              <span key={item.name} className="legend-pill">
                <span className="legend-dot" style={{ background: item.color }} />
                <span>{item.name}: {item.value}%</span>
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Academic Companion Capabilities</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Specialized modes built into EduBot AI beyond basic chat
          </p>
          <div className="activity-list">
            {UNIQUE_CAPABILITIES.map((row) => (
              <div key={row.feature} className="activity-row">
                <div>
                  <div className="activity-title">{row.feature}</div>
                  <div className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                    {row.role}
                  </div>
                </div>
                <span className="col-badge">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatbotAnalytics;
