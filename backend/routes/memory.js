const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

function classifyScore(score) {
  const num = Number(score);
  if (num >= 80) return "strong";
  if (num >= 50) return "average";
  return "weak";
}

function calculateStreak(dateStrings) {
  if (!dateStrings || dateStrings.length === 0) return 0;
  const uniqueDays = [...new Set(dateStrings)].sort().reverse();
  let streak = 0;
  let expected = new Date();
  expected.setHours(0, 0, 0, 0);

  for (const dayStr of uniqueDays) {
    const d = new Date(`${dayStr}T00:00:00`);
    const diffDays = Math.round((expected - d) / (1000 * 60 * 60 * 24));
    if (diffDays === 0 || (streak === 0 && diffDays === 1)) {
      streak += 1;
      expected = new Date(d.getTime() - 86400000);
    } else if (diffDays > 0) {
      break;
    }
  }
  return streak;
}

// 1. Add learning history + upsert topic_performance
router.post("/history", async (req, res) => {
  try {
    const {
      subject,
      topic,
      study_duration = 30,
      quiz_score = null,
      status = "completed",
      difficulty = "intermediate"
    } = req.body;

    if (!subject || !subject.trim() || !topic || !topic.trim()) {
      return res.status(400).json({ error: "Subject and topic are required." });
    }

    const cleanSubject = subject.trim();
    const cleanTopic = topic.trim();
    const duration = Math.min(Math.max(Number(study_duration) || 30, 1), 600);
    const allowedStatus = ["in_progress", "completed", "needs_revision"].includes(status)
      ? status
      : "completed";
    const allowedDiff = ["beginner", "intermediate", "advanced"].includes(difficulty)
      ? difficulty
      : "intermediate";

    let parsedScore = null;
    if (quiz_score !== null && quiz_score !== "" && quiz_score !== undefined) {
      const n = Number(quiz_score);
      if (Number.isNaN(n) || n < 0 || n > 100) {
        return res.status(400).json({ error: "Quiz score must be between 0 and 100." });
      }
      parsedScore = Number(n.toFixed(2));
    }

    const effectiveStatus =
      parsedScore !== null && parsedScore < 50 ? "needs_revision" : allowedStatus;

    const [insertRes] = await pool.query(
      `INSERT INTO learning_history
        (student_id, subject, topic, study_duration, quiz_score, status, difficulty)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.student_id,
        cleanSubject,
        cleanTopic,
        duration,
        parsedScore,
        effectiveStatus,
        allowedDiff
      ]
    );

    if (parsedScore !== null) {
      const [existingPerf] = await pool.query(
        `SELECT perf_id, total_attempts, average_score
         FROM topic_performance
         WHERE student_id = ? AND subject = ? AND topic = ?`,
        [req.user.student_id, cleanSubject, cleanTopic]
      );

      if (existingPerf.length === 0) {
        await pool.query(
          `INSERT INTO topic_performance (student_id, subject, topic, total_attempts, average_score)
           VALUES (?, ?, ?, 1, ?)`,
          [req.user.student_id, cleanSubject, cleanTopic, parsedScore]
        );
      } else {
        const current = existingPerf[0];
        const nextAttempts = current.total_attempts + 1;
        const nextAvg = Number(
          (
            (Number(current.average_score) * current.total_attempts + parsedScore) /
            nextAttempts
          ).toFixed(2)
        );
        await pool.query(
          `UPDATE topic_performance
           SET total_attempts = ?, average_score = ?, last_studied = CURRENT_TIMESTAMP
           WHERE perf_id = ?`,
          [nextAttempts, nextAvg, current.perf_id]
        );
      }
    }

    const [createdRows] = await pool.query(
      "SELECT * FROM learning_history WHERE history_id = ?",
      [insertRes.insertId]
    );

    res.status(201).json({ entry: createdRows[0] });
  } catch (error) {
    console.error("Add learning history error:", error);
    res.status(500).json({ error: "Unable to save learning history." });
  }
});

// 2. Get learning history (with search, subject, status filters)
router.get("/history", async (req, res) => {
  try {
    const { search = "", subject = "", status = "" } = req.query;
    const conditions = ["student_id = ?"];
    const params = [req.user.student_id];

    if (subject.trim()) {
      conditions.push("subject = ?");
      params.push(subject.trim());
    }
    if (status.trim()) {
      conditions.push("status = ?");
      params.push(status.trim());
    }
    if (search.trim()) {
      conditions.push("(topic LIKE ? OR subject LIKE ?)");
      const like = `%${search.trim()}%`;
      params.push(like, like);
    }

    const [rows] = await pool.query(
      `SELECT * FROM learning_history WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC LIMIT 100`,
      params
    );

    res.json({ history: rows });
  } catch (error) {
    console.error("Get learning history error:", error);
    res.status(500).json({ error: "Unable to fetch learning history." });
  }
});

// 3. Get topic performance & classification
router.get("/performance", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT perf_id, subject, topic, total_attempts, average_score, last_studied
       FROM topic_performance
       WHERE student_id = ?
       ORDER BY average_score ASC, last_studied DESC`,
      [req.user.student_id]
    );

    const topics = rows.map((r) => ({
      ...r,
      average_score: Number(r.average_score),
      classification: classifyScore(r.average_score)
    }));

    res.json({ topics });
  } catch (error) {
    console.error("Get topic performance error:", error);
    res.status(500).json({ error: "Unable to load topic performance." });
  }
});

// 4. Detect weak topics
router.get("/weak-topics", async (req, res) => {
  try {
    const [perfRows] = await pool.query(
      `SELECT perf_id, subject, topic, total_attempts, average_score, last_studied
       FROM topic_performance
       WHERE student_id = ? AND average_score < 50
       ORDER BY average_score ASC`,
      [req.user.student_id]
    );

    const weakTopics = perfRows.map((row) => ({
      ...row,
      average_score: Number(row.average_score),
      recommendations: [
        `Revise fundamentals of ${row.topic} in Notes Generator`,
        `Practice 5 targeted MCQs on ${row.topic}`,
        `Ask EduBot AI Tutor for a Beginner-level explanation of ${row.topic}`
      ]
    }));

    res.json({ weakTopics });
  } catch (error) {
    console.error("Weak topics error:", error);
    res.status(500).json({ error: "Unable to analyze weak topics." });
  }
});

// 5. Study Tasks CRUD
router.get("/tasks", async (req, res) => {
  try {
    const [tasks] = await pool.query(
      `SELECT task_id, task_name, subject, topic, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date,
              scheduled_time, duration_minutes, priority, completed, created_at
       FROM study_tasks
       WHERE student_id = ?
       ORDER BY completed ASC, due_date IS NULL, due_date ASC, task_id DESC`,
      [req.user.student_id]
    );
    res.json({ tasks });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ error: "Unable to fetch study tasks." });
  }
});

router.post("/tasks", async (req, res) => {
  try {
    const {
      task_name,
      subject = "General",
      topic = "",
      due_date = null,
      scheduled_time = "",
      duration_minutes = 30,
      priority = "medium"
    } = req.body;

    if (!task_name || !task_name.trim()) {
      return res.status(400).json({ error: "Task title is required." });
    }

    const cleanPriority = ["low", "medium", "high"].includes(priority) ? priority : "medium";
    const duration = Math.min(Math.max(Number(duration_minutes) || 30, 5), 480);

    const [insertRes] = await pool.query(
      `INSERT INTO study_tasks
        (student_id, task_name, subject, topic, due_date, scheduled_time, duration_minutes, priority, completed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [
        req.user.student_id,
        task_name.trim(),
        (subject || "General").trim(),
        (topic || "").trim() || null,
        due_date || null,
        (scheduled_time || "").trim() || null,
        duration,
        cleanPriority
      ]
    );

    const [rows] = await pool.query(
      `SELECT task_id, task_name, subject, topic, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date,
              scheduled_time, duration_minutes, priority, completed, created_at
       FROM study_tasks WHERE task_id = ?`,
      [insertRes.insertId]
    );
    res.status(201).json({ task: rows[0] });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ error: "Unable to create study task." });
  }
});

router.patch("/tasks/:id", async (req, res) => {
  try {
    const taskId = Number(req.params.id);
    const [existing] = await pool.query(
      "SELECT * FROM study_tasks WHERE task_id = ? AND student_id = ?",
      [taskId, req.user.student_id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Task not found." });
    }

    const cur = existing[0];
    const nextTitle = req.body.task_name !== undefined ? String(req.body.task_name).trim() : cur.task_name;
    if (!nextTitle) {
      return res.status(400).json({ error: "Task title cannot be empty." });
    }
    const nextSubject = req.body.subject !== undefined ? String(req.body.subject).trim() : cur.subject;
    const nextTopic = req.body.topic !== undefined ? String(req.body.topic).trim() : cur.topic;
    const nextDue = req.body.due_date !== undefined ? (req.body.due_date || null) : cur.due_date;
    const nextTime = req.body.scheduled_time !== undefined ? (req.body.scheduled_time || null) : cur.scheduled_time;
    const nextDuration =
      req.body.duration_minutes !== undefined
        ? Math.min(Math.max(Number(req.body.duration_minutes) || 30, 5), 480)
        : cur.duration_minutes;
    const nextPriority =
      req.body.priority && ["low", "medium", "high"].includes(req.body.priority)
        ? req.body.priority
        : cur.priority;
    const nextCompleted =
      req.body.completed !== undefined ? Boolean(req.body.completed) : Boolean(cur.completed);

    await pool.query(
      `UPDATE study_tasks
       SET task_name = ?, subject = ?, topic = ?, due_date = ?, scheduled_time = ?,
           duration_minutes = ?, priority = ?, completed = ?
       WHERE task_id = ? AND student_id = ?`,
      [
        nextTitle,
        nextSubject,
        nextTopic,
        nextDue,
        nextTime,
        nextDuration,
        nextPriority,
        nextCompleted,
        taskId,
        req.user.student_id
      ]
    );

    const [updated] = await pool.query(
      `SELECT task_id, task_name, subject, topic, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date,
              scheduled_time, duration_minutes, priority, completed, created_at
       FROM study_tasks WHERE task_id = ?`,
      [taskId]
    );
    res.json({ task: updated[0] });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ error: "Unable to update study task." });
  }
});

router.delete("/tasks/:id", async (req, res) => {
  try {
    const [del] = await pool.query(
      "DELETE FROM study_tasks WHERE task_id = ? AND student_id = ?",
      [Number(req.params.id), req.user.student_id]
    );
    if (del.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found." });
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ error: "Unable to delete study task." });
  }
});

// 6. Real Study Analytics (zero fake data)
router.get("/analytics", async (req, res) => {
  try {
    const studentId = req.user.student_id;

    const [historyRows] = await pool.query(
      `SELECT history_id, subject, topic, study_duration, quiz_score, status,
              DATE_FORMAT(created_at, '%Y-%m-%d') AS study_date, created_at
       FROM learning_history
       WHERE student_id = ?
       ORDER BY created_at ASC`,
      [studentId]
    );

    const [perfRows] = await pool.query(
      "SELECT subject, topic, average_score FROM topic_performance WHERE student_id = ?",
      [studentId]
    );

    const [taskRows] = await pool.query(
      "SELECT completed FROM study_tasks WHERE student_id = ?",
      [studentId]
    );

    const totalMinutes = historyRows.reduce((sum, r) => sum + (Number(r.study_duration) || 0), 0);
    const totalStudyHours = Number((totalMinutes / 60).toFixed(1));
    const topicsCompleted = historyRows.filter((r) => r.status === "completed").length;

    const scoredRows = historyRows.filter((r) => r.quiz_score !== null);
    const averageScore =
      scoredRows.length > 0
        ? Math.round(
            scoredRows.reduce((sum, r) => sum + Number(r.quiz_score), 0) / scoredRows.length
          )
        : null;

    const studyStreak = calculateStreak(historyRows.map((r) => r.study_date));
    const tasksTotal = taskRows.length;
    const tasksCompleted = taskRows.filter((t) => Boolean(t.completed)).length;

    // Weekly study activity grouped by actual study_date (last 7 days with activity or empty)
    const dayMap = new Map();
    for (const row of historyRows) {
      const prev = dayMap.get(row.study_date) || 0;
      dayMap.set(row.study_date, Number((prev + Number(row.study_duration) / 60).toFixed(2)));
    }
    const weeklyActivity = [...dayMap.entries()]
      .slice(-7)
      .map(([date, hours]) => ({ date, hours }));

    // Subject-wise performance from real topic_performance + learning_history
    const subjectMap = new Map();
    for (const row of historyRows) {
      const entry = subjectMap.get(row.subject) || { subject: row.subject, minutes: 0, scores: [] };
      entry.minutes += Number(row.study_duration) || 0;
      if (row.quiz_score !== null) entry.scores.push(Number(row.quiz_score));
      subjectMap.set(row.subject, entry);
    }
    const subjectPerformance = [...subjectMap.values()].map((s) => ({
      subject: s.subject,
      hours: Number((s.minutes / 60).toFixed(1)),
      avgScore:
        s.scores.length > 0
          ? Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length)
          : 0
    }));

    // Learning progress donut breakdown (Strong / Average / Weak)
    let strong = 0;
    let average = 0;
    let weak = 0;
    for (const p of perfRows) {
      const c = classifyScore(p.average_score);
      if (c === "strong") strong += 1;
      else if (c === "average") average += 1;
      else weak += 1;
    }
    const progressBreakdown = [
      { name: "Strong (80%+)", value: strong, color: "#22c55e" },
      { name: "Average (50-79%)", value: average, color: "#0ea5e9" },
      { name: "Weak (<50%)", value: weak, color: "#ef4444" }
    ].filter((d) => d.value > 0);

    // Quiz score improvement line chart
    const quizProgression = scoredRows.slice(-10).map((r, idx) => ({
      attempt: `${r.topic.slice(0, 12)} (#${idx + 1})`,
      score: Number(r.quiz_score)
    }));

    res.json({
      stats: {
        totalStudyHours,
        topicsCompleted,
        averageScore,
        studyStreak,
        tasksCompleted,
        tasksTotal
      },
      weeklyActivity,
      subjectPerformance,
      progressBreakdown,
      quizProgression
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: "Unable to calculate study analytics." });
  }
});

// 7. Personalized AI Recommendations grounded in real DB records
router.post("/recommendations", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const { availableMinutes = 60, examNote = "" } = req.body || {};

    const [perfRows] = await pool.query(
      "SELECT subject, topic, average_score FROM topic_performance WHERE student_id = ? ORDER BY average_score ASC",
      [studentId]
    );
    const [pendingTasks] = await pool.query(
      "SELECT task_name, subject, topic, priority, DATE_FORMAT(due_date, '%Y-%m-%d') AS due_date FROM study_tasks WHERE student_id = ? AND completed = FALSE LIMIT 10",
      [studentId]
    );
    const [recentHistory] = await pool.query(
      "SELECT subject, topic, status, quiz_score FROM learning_history WHERE student_id = ? ORDER BY created_at DESC LIMIT 8",
      [studentId]
    );

    const weak = perfRows.filter((p) => Number(p.average_score) < 50);
    const average = perfRows.filter((p) => Number(p.average_score) >= 50 && Number(p.average_score) < 80);

    if (perfRows.length === 0 && pendingTasks.length === 0 && recentHistory.length === 0) {
      return res.json({
        hasData: false,
        summary: "No study history recorded yet. Log a topic, complete a quiz, or add a study task to unlock personalized AI recommendations.",
        nextTopics: [],
        reviseTopics: [],
        recommendedQuizzes: [],
        suggestedMaterials: []
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "YOUR_GEMINI_API_KEY") {
      try {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `
You are EduBot AI Study Coach.
Student's real database records:
- Weak topics (<50%): ${JSON.stringify(weak)}
- Average topics (50-79%): ${JSON.stringify(average)}
- Pending study tasks: ${JSON.stringify(pendingTasks)}
- Recent study history: ${JSON.stringify(recentHistory)}
- Available study time today: ${availableMinutes} minutes
- Upcoming exam note: ${examNote || "None specified"}

Return ONLY valid JSON with keys:
"summary" (short 1-2 sentence advice),
"nextTopics" (array of 2-3 strings),
"reviseTopics" (array of 2-3 strings),
"recommendedQuizzes" (array of 2-3 strings),
"suggestedMaterials" (array of 2-3 strings).
`;
        const response = await ai.models.generateContent({
          model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
          contents: prompt
        });
        const raw = (response.text || "").replace(/```json|```/gi, "").trim();
        const start = raw.indexOf("{");
        const end = raw.lastIndexOf("}");
        if (start !== -1 && end > start) {
          const parsed = JSON.parse(raw.slice(start, end + 1));
          return res.json({ hasData: true, source: "gemini", ...parsed });
        }
      } catch (aiErr) {
        console.error("AI recommendations fallback:", aiErr.message);
      }
    }

    const reviseTopics =
      weak.length > 0
        ? weak.map((w) => `${w.subject}: ${w.topic} (avg ${Math.round(w.average_score)}%)`)
        : average.map((a) => `${a.subject}: ${a.topic} (avg ${Math.round(a.average_score)}%)`);

    const nextTopics =
      pendingTasks.length > 0
        ? pendingTasks.slice(0, 3).map((t) => `${t.subject}: ${t.topic || t.task_name} (${t.priority} priority)`)
        : recentHistory.slice(0, 2).map((h) => `Advance from ${h.subject} — ${h.topic}`);

    const recommendedQuizzes =
      weak.length > 0
        ? weak.slice(0, 3).map((w) => `${w.topic} (${w.subject}) — 5 MCQs`)
        : recentHistory.slice(0, 2).map((h) => `${h.topic} (${h.subject}) — Review Quiz`);

    const suggestedMaterials = [
      weak[0]
        ? `Generate Exam Revision Notes for ${weak[0].topic} in Notes Generator`
        : "Summarize your latest studied topic in Notes Generator",
      `Allocate ${Math.min(Number(availableMinutes) || 60, 45)} min today to ${
        weak[0]?.topic || pendingTasks[0]?.task_name || recentHistory[0]?.topic || "your next lesson"
      }`,
      examNote ? `Focus checkpoint for upcoming exam: ${examNote}` : "Review flashcards before ending today's session"
    ];

    return res.json({
      hasData: true,
      source: "database-analysis",
      summary:
        weak.length > 0
          ? `Detected ${weak.length} weak topic(s) below 50%. Prioritize revising ${weak[0].topic} for ${Math.min(
              Number(availableMinutes) || 60,
              40
            )} minutes today.`
          : `You have ${pendingTasks.length} pending study task(s) and ${recentHistory.length} recorded session(s). Keep building momentum!`,
      nextTopics,
      reviseTopics,
      recommendedQuizzes,
      suggestedMaterials
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    res.status(500).json({ error: "Unable to generate study recommendations." });
  }
});

module.exports = router;
