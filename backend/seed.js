require("dotenv").config();
const pool = require("./config/db");
const { getMongoDb, useMongo, getNextSequence } = require("./config/mongo");
const {
  SEED_STUDENTS,
  SEED_QUIZZES,
  getSeedDetailsForUsername
} = require("./utils/seedData");

function dateOffsetIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function dateAgo(daysAgo) {
  return new Date(Date.now() - daysAgo * 86400000);
}

async function seedMySQL() {
  try {
    await pool.query("SELECT 1");
  } catch (err) {
    console.log("MySQL skipped (not reachable):", err.message);
    return;
  }

  const studentIds = {};
  for (const s of SEED_STUDENTS) {
    const [existing] = await pool.query(
      "SELECT student_id FROM students WHERE username = ? OR email = ? LIMIT 1",
      [s.username, s.email]
    );
    if (existing.length > 0) {
      studentIds[s.username] = existing[0].student_id;
    } else {
      const [res] = await pool.query(
        "INSERT INTO students (name, username, email, phone, password, auth_provider, preferred_language) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [s.name, s.username, s.email, s.phone, s.password, s.auth_provider, s.preferred_language]
      );
      studentIds[s.username] = res.insertId;
    }
  }

  const [existingQuizzes] = await pool.query("SELECT COUNT(*) AS cnt FROM quizzes");
  let firstQuizId = null;
  if (existingQuizzes[0].cnt === 0) {
    for (const q of SEED_QUIZZES) {
      const [qRes] = await pool.query(
        "INSERT INTO quizzes (title, subject, difficulty) VALUES (?, ?, ?)",
        [q.title, q.subject, q.difficulty]
      );
      if (!firstQuizId) firstQuizId = qRes.insertId;
    }
  } else {
    const [qRows] = await pool.query("SELECT quiz_id FROM quizzes LIMIT 1");
    firstQuizId = qRows[0]?.quiz_id || null;
  }

  for (const s of SEED_STUDENTS) {
    const sid = studentIds[s.username];
    const details = getSeedDetailsForUsername(s.username);

    const [histCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM learning_history WHERE student_id = ?", [sid]);
    if (histCnt[0].cnt === 0) {
      for (const h of details.learningHistory) {
        await pool.query(
          "INSERT INTO learning_history (student_id, subject, topic, study_duration, quiz_score, status, difficulty, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [sid, h.subject, h.topic, h.study_duration, h.quiz_score, h.status, h.difficulty, dateAgo(h.daysAgo)]
        );
      }
    }

    for (const p of details.topicPerformance) {
      await pool.query(
        `INSERT INTO topic_performance (student_id, subject, topic, total_attempts, average_score)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE total_attempts = total_attempts`,
        [sid, p.subject, p.topic, p.total_attempts, p.average_score]
      );
    }

    const [taskCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM study_tasks WHERE student_id = ?", [sid]);
    if (taskCnt[0].cnt === 0) {
      for (const t of details.studyTasks) {
        await pool.query(
          "INSERT INTO study_tasks (student_id, task_name, subject, topic, due_date, scheduled_time, duration_minutes, priority, completed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [sid, t.task_name, t.subject, t.topic, dateOffsetIso(t.dueOffsetDays), t.scheduled_time, t.duration_minutes, t.priority, t.completed]
        );
      }
    }

    const [chatCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM chat_sessions WHERE student_id = ?", [sid]);
    if (chatCnt[0].cnt === 0 && details.chatSessions.length > 0) {
      for (const cs of details.chatSessions) {
        const [sRes] = await pool.query("INSERT INTO chat_sessions (student_id, title) VALUES (?, ?)", [sid, cs.title]);
        for (const m of cs.messages) {
          await pool.query(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)",
            [sRes.insertId, m.role, m.content]
          );
        }
      }
    }

    const [searchCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM research_search_history WHERE student_id = ?", [sid]);
    if (searchCnt[0].cnt === 0) {
      for (const rs of details.ieeeSearches) {
        await pool.query(
          "INSERT INTO research_search_history (student_id, query_text, category, results_count, source) VALUES (?, ?, ?, ?, ?)",
          [sid, rs.query_text, rs.category, rs.results_count, rs.source]
        );
      }
    }

    const [paperCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM saved_research_papers WHERE student_id = ?", [sid]);
    if (paperCnt[0].cnt === 0) {
      for (const sp of details.savedPapers) {
        await pool.query(
          `INSERT INTO saved_research_papers
           (student_id, external_id, title, authors, publication_name, publication_year, publication_type, subject, abstract_text, doi, ieee_url, access_type, is_demo)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [sid, sp.external_id, sp.title, sp.authors, sp.publication_name, sp.publication_year, sp.publication_type, sp.subject, sp.abstract_text, sp.doi, sp.ieee_url, sp.access_type, sp.is_demo]
        );
      }
    }

    const [projCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM research_projects WHERE student_id = ?", [sid]);
    if (projCnt[0].cnt === 0) {
      for (const rp of details.researchProjects) {
        await pool.query(
          "INSERT INTO research_projects (student_id, title, domain, problem_statement, technologies, objectives, report_markdown) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [sid, rp.title, rp.domain, rp.problem_statement, rp.technologies, rp.objectives, rp.report_markdown]
        );
      }
    }

    if (firstQuizId) {
      const [qrCnt] = await pool.query("SELECT COUNT(*) AS cnt FROM quiz_results WHERE student_id = ?", [sid]);
      if (qrCnt[0].cnt === 0) {
        await pool.query(
          "INSERT INTO quiz_results (student_id, quiz_id, score, total_marks) VALUES (?, ?, ?, 100)",
          [sid, firstQuizId, s.username === "student" ? 85 : 88]
        );
      }
    }
  }

  console.log(`MySQL seeded cleanly (${SEED_STUDENTS.length} users + study details).`);
}

async function seedMongoDb(db) {
  const studentIds = {};
  for (const s of SEED_STUDENTS) {
    const existing = await db.collection("students").findOne({
      $or: [{ username: s.username }, { email: s.email }]
    });
    if (existing) {
      studentIds[s.username] = existing.student_id;
    } else {
      const student_id = await getNextSequence(db, "student_id");
      await db.collection("students").insertOne({
        student_id,
        ...s,
        created_at: new Date()
      });
      studentIds[s.username] = student_id;
    }
  }

  const quizCount = await db.collection("quizzes").countDocuments();
  let firstQuizId = null;
  if (quizCount === 0) {
    for (const q of SEED_QUIZZES) {
      const quiz_id = await getNextSequence(db, "quiz_id");
      if (!firstQuizId) firstQuizId = quiz_id;
      await db.collection("quizzes").insertOne({
        quiz_id,
        ...q,
        created_at: new Date()
      });
    }
  } else {
    const qDoc = await db.collection("quizzes").findOne({});
    firstQuizId = qDoc?.quiz_id || null;
  }

  for (const s of SEED_STUDENTS) {
    const sid = studentIds[s.username];
    const details = getSeedDetailsForUsername(s.username);

    if ((await db.collection("learning_history").countDocuments({ student_id: sid })) === 0) {
      for (const h of details.learningHistory) {
        const history_id = await getNextSequence(db, "history_id");
        await db.collection("learning_history").insertOne({
          history_id,
          student_id: sid,
          subject: h.subject,
          topic: h.topic,
          study_duration: h.study_duration,
          quiz_score: h.quiz_score,
          status: h.status,
          difficulty: h.difficulty,
          created_at: dateAgo(h.daysAgo)
        });
      }
    }

    for (const p of details.topicPerformance) {
      const exists = await db.collection("topic_performance").findOne({
        student_id: sid,
        subject: p.subject,
        topic: p.topic
      });
      if (!exists) {
        const perf_id = await getNextSequence(db, "perf_id");
        await db.collection("topic_performance").insertOne({
          perf_id,
          student_id: sid,
          ...p,
          last_studied: new Date()
        });
      }
    }

    if ((await db.collection("study_tasks").countDocuments({ student_id: sid })) === 0) {
      for (const t of details.studyTasks) {
        const task_id = await getNextSequence(db, "task_id");
        await db.collection("study_tasks").insertOne({
          task_id,
          student_id: sid,
          task_name: t.task_name,
          subject: t.subject,
          topic: t.topic,
          due_date: dateOffsetIso(t.dueOffsetDays),
          scheduled_time: t.scheduled_time,
          duration_minutes: t.duration_minutes,
          priority: t.priority,
          completed: t.completed,
          created_at: new Date()
        });
      }
    }

    if ((await db.collection("chat_sessions").countDocuments({ student_id: sid })) === 0 && details.chatSessions.length > 0) {
      for (const cs of details.chatSessions) {
        const session_id = await getNextSequence(db, "session_id");
        await db.collection("chat_sessions").insertOne({
          session_id,
          student_id: sid,
          title: cs.title,
          created_at: new Date()
        });
        for (const m of cs.messages) {
          const message_id = await getNextSequence(db, "message_id");
          await db.collection("chat_messages").insertOne({
            message_id,
            session_id,
            role: m.role,
            content: m.content,
            created_at: new Date()
          });
        }
      }
    }

    if ((await db.collection("research_search_history").countDocuments({ student_id: sid })) === 0) {
      for (const rs of details.ieeeSearches) {
        const search_id = await getNextSequence(db, "search_id");
        await db.collection("research_search_history").insertOne({
          search_id,
          student_id: sid,
          ...rs,
          created_at: new Date()
        });
      }
    }

    if ((await db.collection("saved_research_papers").countDocuments({ student_id: sid })) === 0) {
      for (const sp of details.savedPapers) {
        const paper_id = await getNextSequence(db, "paper_id");
        await db.collection("saved_research_papers").insertOne({
          paper_id,
          student_id: sid,
          ...sp,
          created_at: new Date()
        });
      }
    }

    if ((await db.collection("research_projects").countDocuments({ student_id: sid })) === 0) {
      for (const rp of details.researchProjects) {
        const project_id = await getNextSequence(db, "project_id");
        await db.collection("research_projects").insertOne({
          project_id,
          student_id: sid,
          ...rp,
          created_at: new Date()
        });
      }
    }

    if (firstQuizId && (await db.collection("quiz_results").countDocuments({ student_id: sid })) === 0) {
      const result_id = await getNextSequence(db, "result_id");
      await db.collection("quiz_results").insertOne({
        result_id,
        student_id: sid,
        quiz_id: firstQuizId,
        score: s.username === "student" ? 85 : 88,
        total_marks: 100,
        attempted_at: new Date()
      });
    }
  }

  console.log(`MongoDB Atlas seeded cleanly (${SEED_STUDENTS.length} users + study details).`);
}

if (require.main === module) {
  (async () => {
    await seedMySQL();
    if (await useMongo()) {
      const db = await getMongoDb();
      await seedMongoDb(db);
    } else {
      console.log("MongoDB Atlas skipped (add 0.0.0.0/0 in Atlas Network Access to auto-seed Atlas too).");
    }
    process.exit(0);
  })().catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
}

module.exports = { seedMySQL, seedMongoDb };
