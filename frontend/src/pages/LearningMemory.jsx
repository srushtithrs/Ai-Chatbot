import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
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
  AlertTriangle,
  BookOpen,
  Brain,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  X
} from "lucide-react";
import {
  addLearningHistory,
  createStudyTask,
  deleteStudyTask,
  generateStudyRecommendations,
  getLearningAnalytics,
  getLearningHistory,
  getStudyTasks,
  getTopicPerformance,
  getWeakTopics,
  updateStudyTask
} from "../services/api";

function LearningMemory() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Real DB states
  const [analytics, setAnalytics] = useState(null);
  const [history, setHistory] = useState([]);
  const [topics, setTopics] = useState([]);
  const [weakTopics, setWeakTopics] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [recsLoading, setRecsLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Add Learning History Form
  const [logSubject, setLogSubject] = useState("");
  const [logTopic, setLogTopic] = useState("");
  const [logDuration, setLogDuration] = useState(30);
  const [logScore, setLogScore] = useState("");
  const [logStatus, setLogStatus] = useState("completed");
  const [logDifficulty, setLogDifficulty] = useState("intermediate");
  const [savingHistory, setSavingHistory] = useState(false);

  // Add / Edit Task Form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskSubject, setTaskSubject] = useState("");
  const [taskTopic, setTaskTopic] = useState("");
  const [taskDate, setTaskDate] = useState("");
  const [taskTime, setTaskTime] = useState("");
  const [taskDuration, setTaskDuration] = useState(30);
  const [taskPriority, setTaskPriority] = useState("medium");
  const [savingTask, setSavingTask] = useState(false);

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editDraft, setEditDraft] = useState({});

  // Recommendation Context Inputs
  const [availableMinutes, setAvailableMinutes] = useState(60);
  const [examNote, setExamNote] = useState("");

  const fetchMemoryData = useCallback(async () => {
    const [anRes, histRes, perfRes, weakRes, taskRes] = await Promise.all([
      getLearningAnalytics(),
      getLearningHistory({ search, subject: subjectFilter, status: statusFilter }),
      getTopicPerformance(),
      getWeakTopics(),
      getStudyTasks()
    ]);
    return { anRes, histRes, perfRes, weakRes, taskRes };
  }, [search, subjectFilter, statusFilter]);

  const loadAllData = useCallback(async () => {
    setError("");
    try {
      const { anRes, histRes, perfRes, weakRes, taskRes } = await fetchMemoryData();
      setAnalytics(anRes);
      setHistory(histRes.history || []);
      setTopics(perfRes.topics || []);
      setWeakTopics(weakRes.weakTopics || []);
      setTasks(taskRes.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Unable to load Learning Memory data. Ensure you are logged in and the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchMemoryData]);

  useEffect(() => {
    let active = true;
    fetchMemoryData()
      .then(({ anRes, histRes, perfRes, weakRes, taskRes }) => {
        if (!active) return;
        setError("");
        setAnalytics(anRes);
        setHistory(histRes.history || []);
        setTopics(perfRes.topics || []);
        setWeakTopics(weakRes.weakTopics || []);
        setTasks(taskRes.tasks || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.error ||
            "Unable to load Learning Memory data. Ensure you are logged in and the backend is running."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchMemoryData]);

  const flashSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleAddHistory = async (e) => {
    e.preventDefault();
    if (!logSubject.trim() || !logTopic.trim()) return;

    setSavingHistory(true);
    setError("");
    try {
      await addLearningHistory({
        subject: logSubject,
        topic: logTopic,
        study_duration: Number(logDuration) || 30,
        quiz_score: logScore === "" ? null : Number(logScore),
        status: logStatus,
        difficulty: logDifficulty
      });
      setLogSubject("");
      setLogTopic("");
      setLogScore("");
      flashSuccess("Study session saved to Learning Memory.");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to save study session.");
    } finally {
      setSavingHistory(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    setSavingTask(true);
    setError("");
    try {
      await createStudyTask({
        task_name: taskTitle,
        subject: taskSubject || "General",
        topic: taskTopic,
        due_date: taskDate || null,
        scheduled_time: taskTime,
        duration_minutes: Number(taskDuration) || 30,
        priority: taskPriority
      });
      setTaskTitle("");
      setTaskSubject("");
      setTaskTopic("");
      setTaskDate("");
      setTaskTime("");
      flashSuccess("Study task added to Smart Planner.");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to add study task.");
    } finally {
      setSavingTask(false);
    }
  };

  const handleToggleTask = async (task) => {
    try {
      await updateStudyTask(task.task_id, { completed: !task.completed });
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to update task.");
    }
  };

  const handleSaveTaskEdit = async (taskId) => {
    try {
      await updateStudyTask(taskId, editDraft);
      setEditingTaskId(null);
      flashSuccess("Study task updated.");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to save task changes.");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteStudyTask(taskId);
      flashSuccess("Study task deleted.");
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to delete task.");
    }
  };

  const handleGenerateRecommendations = async () => {
    setRecsLoading(true);
    setError("");
    try {
      const data = await generateStudyRecommendations({ availableMinutes, examNote });
      setRecommendations(data);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to generate AI recommendations.");
    } finally {
      setRecsLoading(false);
    }
  };

  const stats = analytics?.stats || {
    totalStudyHours: 0,
    topicsCompleted: 0,
    averageScore: null,
    studyStreak: 0,
    tasksCompleted: 0,
    tasksTotal: 0
  };

  const uniqueSubjects = [...new Set(history.map((h) => h.subject))];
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
            <Brain size={14} />
            <span>AI Learning Memory & Smart Study Planner</span>
          </span>
          <h2 style={{ margin: "10px 0 4px" }}>AI Learning Memory</h2>
          <p className="muted-text">
            Tracks your real study history, detects weak topics, and generates personalized study plans from your database records.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {successMsg && <div className="alert-info">{successMsg}</div>}

      {/* Real KPI Strip (No Fake Data) */}
      <div className="stats-grid">
        <div className="card stat-card">
          <Clock size={22} color="#0ea5e9" />
          <div>
            <div className="stat-value">
              {loading ? "--" : `${stats.totalStudyHours} hrs`}
            </div>
            <div className="muted-text">Study Hours</div>
          </div>
        </div>

        <div className="card stat-card">
          <BookOpen size={22} color="#22c55e" />
          <div>
            <div className="stat-value">
              {loading ? "--" : stats.topicsCompleted}
            </div>
            <div className="muted-text">Topics Completed</div>
          </div>
        </div>

        <div className="card stat-card">
          <Trophy size={22} color="#8b5cf6" />
          <div>
            <div className="stat-value">
              {loading || stats.averageScore === null ? "--" : `${stats.averageScore}%`}
            </div>
            <div className="muted-text">Average Score</div>
          </div>
        </div>

        <div className="card stat-card">
          <Flame size={22} color="#f59e0b" />
          <div>
            <div className="stat-value">
              {loading ? "--" : `${stats.studyStreak} d`}
            </div>
            <div className="muted-text">Study Streak</div>
          </div>
        </div>

        <div className="card stat-card">
          <CheckCircle2 size={22} color="#0284c7" />
          <div>
            <div className="stat-value">
              {loading ? "--" : `${stats.tasksCompleted} / ${stats.tasksTotal}`}
            </div>
            <div className="muted-text">Tasks Completed</div>
          </div>
        </div>
      </div>

      {/* Weak Topic Detection + Recommended For You */}
      <div className="charts-grid-2">
        <div className="card">
          <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
            <AlertTriangle size={19} color="#ef4444" />
            <span>Your Weak Topics & Topic Analysis</span>
          </h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Strong: 80%+ • Average: 50–79% • Weak: below 50%
          </p>

          {topics.length === 0 ? (
            <div className="empty-state-box">
              Real topic performance will appear here after assessments. Log a topic with a quiz score below or complete a quiz in Quiz Generator.
            </div>
          ) : (
            <div className="activity-list">
              {weakTopics.map((w) => (
                <div key={w.perf_id} className="activity-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <div className="dashboard-section-header">
                    <div>
                      <div className="activity-title">{w.topic} ({w.subject})</div>
                      <div className="muted-text" style={{ fontSize: "0.8rem", margin: 0 }}>
                        Avg Score: {Math.round(w.average_score)}% • Attempts: {w.total_attempts}
                      </div>
                    </div>
                    <span className="status-pill-weak">Weak • Needs Revision</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                    <Link to="/quiz" className="btn-secondary">Practice Quiz</Link>
                    <Link to="/chatbot?mode=learn" className="btn-secondary">Ask AI Tutor</Link>
                    <Link to="/notes" className="btn-secondary">Revision Notes</Link>
                  </div>
                </div>
              ))}

              {topics
                .filter((t) => t.classification !== "weak")
                .map((t) => (
                  <div key={t.perf_id} className="activity-row">
                    <div>
                      <div className="activity-title">{t.topic} ({t.subject})</div>
                      <div className="muted-text" style={{ fontSize: "0.8rem", margin: 0 }}>
                        Avg Score: {Math.round(t.average_score)}% • Attempts: {t.total_attempts}
                      </div>
                    </div>
                    <span
                      className={
                        t.classification === "strong" ? "status-pill-strong" : "status-pill-avg"
                      }
                    >
                      {t.classification === "strong" ? "Strong" : "Average"}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
            <Sparkles size={19} color="var(--accent-primary)" />
            <span>Recommended For You</span>
          </h3>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Personalized AI study plan based on your weak topics, tasks, and available time
          </p>

          <div className="inline-form" style={{ marginBottom: 14 }}>
            <input
              type="number"
              min={10}
              max={480}
              value={availableMinutes}
              onChange={(e) => setAvailableMinutes(e.target.value)}
              placeholder="Minutes today"
              style={{ maxWidth: 130 }}
            />
            <input
              value={examNote}
              onChange={(e) => setExamNote(e.target.value)}
              placeholder="Upcoming exam or focus (optional)..."
            />
            <button
              type="button"
              className="btn-primary"
              onClick={handleGenerateRecommendations}
              disabled={recsLoading}
            >
              {recsLoading ? "Analyzing..." : "Generate Plan"}
            </button>
          </div>

          {!recommendations ? (
            <div className="empty-state-box">
              Click <strong>Generate Plan</strong> to analyze your database history, weak topics, and pending study tasks.
            </div>
          ) : (
            <div className="activity-list">
              <div className="alert-info" style={{ marginTop: 0 }}>
                {recommendations.summary}
              </div>
              {recommendations.reviseTopics?.length > 0 && (
                <div className="activity-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div className="activity-title">Topics to Revise</div>
                  {recommendations.reviseTopics.map((item, i) => (
                    <span key={i} className="muted-text" style={{ fontSize: "0.83rem" }}>• {item}</span>
                  ))}
                </div>
              )}
              {recommendations.nextTopics?.length > 0 && (
                <div className="activity-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div className="activity-title">Topics to Study Next</div>
                  {recommendations.nextTopics.map((item, i) => (
                    <span key={i} className="muted-text" style={{ fontSize: "0.83rem" }}>• {item}</span>
                  ))}
                </div>
              )}
              {recommendations.recommendedQuizzes?.length > 0 && (
                <div className="activity-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                  <div className="activity-title">Recommended Quizzes</div>
                  {recommendations.recommendedQuizzes.map((item, i) => (
                    <span key={i} className="muted-text" style={{ fontSize: "0.83rem" }}>• {item}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Real Database Analytics Charts */}
      <div className="charts-grid-2">
        <div className="card chart-card">
          <h3>Weekly Study Activity (Hours)</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Populated directly from your recorded learning history
          </p>
          {analytics?.weeklyActivity?.length ? (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={analytics.weeklyActivity}>
                  <XAxis dataKey="date" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="hours" name="Study Hours" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state-box">
              Chart will populate from your study history once you log a session.
            </div>
          )}
        </div>

        <div className="card chart-card">
          <h3>Subject-Wise Performance (%)</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Average quiz score per studied subject
          </p>
          {analytics?.subjectPerformance?.length ? (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={analytics.subjectPerformance}>
                  <XAxis dataKey="subject" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="avgScore" name="Avg Score (%)" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state-box">
              Subject scores appear automatically after logging or completing a quiz.
            </div>
          )}
        </div>

        <div className="card chart-card">
          <h3>Learning Progress Breakdown</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Strong vs Average vs Weak topics
          </p>
          {analytics?.progressBreakdown?.length ? (
            <>
              <div style={{ width: "100%", height: 210 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={analytics.progressBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {analytics.progressBreakdown.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend-row">
                {analytics.progressBreakdown.map((item) => (
                  <span key={item.name} className="legend-pill">
                    <span className="legend-dot" style={{ background: item.color }} />
                    <span>{item.name}: {item.value}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state-box">
              Mastery distribution will appear once topics have quiz scores.
            </div>
          )}
        </div>

        <div className="card chart-card">
          <h3>Quiz Score Improvement</h3>
          <p className="muted-text" style={{ marginBottom: 12 }}>
            Chronological score progression across attempts
          </p>
          {analytics?.quizProgression?.length ? (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <LineChart data={analytics.quizProgression}>
                  <XAxis dataKey="attempt" stroke="var(--text-muted)" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Quiz Score (%)"
                    stroke="#22c55e"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state-box">
              Complete quizzes or log quiz scores to track improvement over time.
            </div>
          )}
        </div>
      </div>

      {/* Learning Memory Section */}
      <div className="card">
        <h3>Learning Memory Log</h3>
        <p className="muted-text" style={{ marginBottom: 14 }}>
          Record topics studied, duration, and quiz scores to keep your memory accurate
        </p>

        <form onSubmit={handleAddHistory} className="inline-form" style={{ marginBottom: 18 }}>
          <input
            value={logSubject}
            onChange={(e) => setLogSubject(e.target.value)}
            placeholder="Subject (e.g., DBMS, Python)"
            required
          />
          <input
            value={logTopic}
            onChange={(e) => setLogTopic(e.target.value)}
            placeholder="Topic studied (e.g., Normalization)"
            required
          />
          <input
            type="number"
            min={1}
            max={600}
            value={logDuration}
            onChange={(e) => setLogDuration(e.target.value)}
            placeholder="Minutes"
            style={{ maxWidth: 110 }}
          />
          <input
            type="number"
            min={0}
            max={100}
            value={logScore}
            onChange={(e) => setLogScore(e.target.value)}
            placeholder="Quiz % (opt)"
            style={{ maxWidth: 125 }}
          />
          <select value={logDifficulty} onChange={(e) => setLogDifficulty(e.target.value)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <select value={logStatus} onChange={(e) => setLogStatus(e.target.value)}>
            <option value="completed">Completed</option>
            <option value="in_progress">In Progress</option>
            <option value="needs_revision">Needs Revision</option>
          </select>
          <button type="submit" className="btn-primary" disabled={savingHistory}>
            <Plus size={16} />
            <span>{savingHistory ? "Saving..." : "Log Study"}</span>
          </button>
        </form>

        {/* Search & Filter */}
        <div className="menu-controls" style={{ marginBottom: 14 }}>
          <div className="menu-search-box">
            <Search size={15} color="var(--text-muted)" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search studied topics..."
            />
          </div>

          <div className="inline-form">
            <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
              <option value="">All Subjects</option>
              {uniqueSubjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="needs_revision">Needs Revision</option>
            </select>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="empty-state-box">
            No learning history records found yet. Log your first study session above!
          </div>
        ) : (
          <div className="activity-list">
            {history.map((item) => (
              <div key={item.history_id} className="activity-row">
                <div>
                  <div className="activity-title">
                    {item.topic} — <span style={{ color: "var(--accent-primary)" }}>{item.subject}</span>
                  </div>
                  <div className="muted-text" style={{ fontSize: "0.82rem", margin: 0 }}>
                    {item.study_duration} min • {item.difficulty}
                    {item.quiz_score !== null ? ` • Score: ${Math.round(item.quiz_score)}%` : ""}
                  </div>
                </div>
                <span className="col-badge">{item.status.replace("_", " ")}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Smart Study Planner */}
      <div className="card">
        <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
          <Calendar size={19} color="var(--accent-primary)" />
          <span>AI Smart Study Planner</span>
        </h3>
        <p className="muted-text" style={{ marginBottom: 14 }}>
          Schedule daily and weekly tasks with subject, topic, time, duration, and priority
        </p>

        <form onSubmit={handleAddTask} className="inline-form" style={{ marginBottom: 16 }}>
          <input
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Task title (e.g., Revise SQL Joins)"
            required
          />
          <input
            value={taskSubject}
            onChange={(e) => setTaskSubject(e.target.value)}
            placeholder="Subject"
          />
          <input
            value={taskTopic}
            onChange={(e) => setTaskTopic(e.target.value)}
            placeholder="Topic"
          />
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
          />
          <input
            type="time"
            value={taskTime}
            onChange={(e) => setTaskTime(e.target.value)}
          />
          <input
            type="number"
            min={5}
            max={480}
            value={taskDuration}
            onChange={(e) => setTaskDuration(e.target.value)}
            placeholder="Min"
            style={{ maxWidth: 95 }}
          />
          <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <button type="submit" className="btn-primary" disabled={savingTask}>
            <Plus size={16} />
            <span>{savingTask ? "Adding..." : "Add Task"}</span>
          </button>
        </form>

        {tasks.length === 0 ? (
          <div className="empty-state-box">
            No study tasks scheduled yet. Add your first study task above!
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task.task_id} className="activity-row" style={{ alignItems: "center" }}>
                {editingTaskId === task.task_id ? (
                  <div className="inline-form" style={{ width: "100%" }}>
                    <input
                      value={editDraft.task_name ?? task.task_name}
                      onChange={(e) =>
                        setEditDraft((prev) => ({ ...prev, task_name: e.target.value }))
                      }
                    />
                    <input
                      value={editDraft.subject ?? task.subject ?? ""}
                      onChange={(e) =>
                        setEditDraft((prev) => ({ ...prev, subject: e.target.value }))
                      }
                    />
                    <select
                      value={editDraft.priority ?? task.priority ?? "medium"}
                      onChange={(e) =>
                        setEditDraft((prev) => ({ ...prev, priority: e.target.value }))
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleSaveTaskEdit(task.task_id)}
                    >
                      <Check size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditingTaskId(null)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    <label className="task-check">
                      <input
                        type="checkbox"
                        checked={Boolean(task.completed)}
                        onChange={() => handleToggleTask(task)}
                      />
                      <div>
                        <div className={`activity-title ${task.completed ? "task-done" : ""}`}>
                          {task.task_name}
                        </div>
                        <div className="muted-text" style={{ fontSize: "0.8rem", margin: 0 }}>
                          {task.subject || "General"}
                          {task.topic ? ` • ${task.topic}` : ""}
                          {task.due_date ? ` • ${task.due_date}` : ""}
                          {task.scheduled_time ? ` ${task.scheduled_time}` : ""}
                          {` • ${task.duration_minutes || 30}m`}
                        </div>
                      </div>
                    </label>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className={`priority-${task.priority || "medium"}`}>
                        {task.priority || "medium"}
                      </span>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setEditingTaskId(task.task_id);
                          setEditDraft({
                            task_name: task.task_name,
                            subject: task.subject || "",
                            priority: task.priority || "medium"
                          });
                        }}
                        aria-label="Edit task"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleDeleteTask(task.task_id)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LearningMemory;
