const { MongoClient } = require("mongodb");

const MONGODB_URI = () => (process.env.MONGODB_URI || "").trim();
const MONGODB_DB_NAME = () => (process.env.MONGODB_DB_NAME || "edubot_ai").trim();

const NEGATIVE_CACHE_TTL_MS = 15000;
let mongoReadyCached = null;
let lastCheckedAt = 0;
let lastMongoError = "";

function sanitizeMongoMessage(msg) {
  return String(msg || "")
    .replace(/mongodb\+srv:\/\/[^@]+@/gi, "mongodb+srv://***@")
    .replace(/mongodb:\/\/[^@]+@/gi, "mongodb://***@");
}

/**
 * Ensures collections, performance indexes, and the demo student exist once per server lifecycle.
 */
async function ensureMongoSetup(db) {
  if (globalThis._edubotMongoSetupDone) return;
  if (!globalThis._edubotMongoSetupPromise) {
    globalThis._edubotMongoSetupPromise = (async () => {
      await Promise.all([
        db.collection("students").createIndex({ student_id: 1 }, { unique: true }),
        db.collection("students").createIndex({ username: 1 }, { unique: true, sparse: true }),
        db.collection("students").createIndex({ email: 1 }, { unique: true, sparse: true }),
        db.collection("students").createIndex({ phone: 1 }, { unique: true, sparse: true }),
        db.collection("chat_sessions").createIndex({ session_id: 1 }, { unique: true }),
        db.collection("chat_sessions").createIndex({ student_id: 1, created_at: -1 }),
        db.collection("chat_messages").createIndex({ session_id: 1, message_id: 1 }),
        db.collection("quizzes").createIndex({ quiz_id: 1 }, { unique: true }),
        db.collection("quiz_results").createIndex({ student_id: 1, attempted_at: -1 }),
        db.collection("study_tasks").createIndex({ task_id: 1 }, { unique: true }),
        db.collection("study_tasks").createIndex({ student_id: 1, completed: 1, due_date: 1, task_id: -1 }),
        db.collection("learning_history").createIndex({ history_id: 1 }, { unique: true }),
        db.collection("learning_history").createIndex({ student_id: 1, created_at: -1 }),
        db.collection("learning_history").createIndex({ student_id: 1, subject: 1, status: 1 }),
        db.collection("topic_performance").createIndex({ perf_id: 1 }, { unique: true }),
        db.collection("topic_performance").createIndex({ student_id: 1, subject: 1, topic: 1 }, { unique: true }),
        db.collection("topic_performance").createIndex({ student_id: 1, average_score: 1, last_studied: -1 }),
        db.collection("research_search_history").createIndex({ search_id: 1 }, { unique: true }),
        db.collection("research_search_history").createIndex({ student_id: 1, created_at: -1 }),
        db.collection("saved_research_papers").createIndex({ paper_id: 1 }, { unique: true }),
        db.collection("saved_research_papers").createIndex({ student_id: 1, external_id: 1 }, { unique: true }),
        db.collection("saved_research_papers").createIndex({ student_id: 1, created_at: -1 }),
        db.collection("research_chat_history").createIndex({ chat_id: 1 }, { unique: true }),
        db.collection("research_chat_history").createIndex({ student_id: 1, created_at: 1 }),
        db.collection("research_projects").createIndex({ project_id: 1 }, { unique: true }),
        db.collection("research_projects").createIndex({ student_id: 1, created_at: -1 })
      ]);

      // Auto-seed sample students, quizzes, history, tasks, and IEEE records on first Atlas connect
      const existingCount = await db.collection("students").countDocuments();
      if (existingCount === 0) {
        const { seedMongoDb } = require("../seed");
        await seedMongoDb(db);
      }

      globalThis._edubotMongoSetupDone = true;
    })().catch((err) => {
      globalThis._edubotMongoSetupPromise = null;
      throw err;
    });
  }
  await globalThis._edubotMongoSetupPromise;
}

async function getMongoDb() {
  const uri = MONGODB_URI();
  if (!uri) return null;

  if (!globalThis._edubotMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000
    });
    globalThis._edubotMongoClientPromise = client.connect().catch((err) => {
      globalThis._edubotMongoClientPromise = null;
      throw err;
    });
  }

  const client = await globalThis._edubotMongoClientPromise;
  const db = client.db(MONGODB_DB_NAME());
  await ensureMongoSetup(db);
  return db;
}

async function useMongo() {
  if (!MONGODB_URI()) {
    lastMongoError = "MONGODB_URI environment variable is not set.";
    return false;
  }
  if (mongoReadyCached === true) return true;
  if (mongoReadyCached === false && Date.now() - lastCheckedAt < NEGATIVE_CACHE_TTL_MS) {
    return false;
  }

  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
    lastCheckedAt = Date.now();
    mongoReadyCached = true;
    lastMongoError = "";
    return true;
  } catch (err) {
    const clean = sanitizeMongoMessage(err.message);
    console.error("MongoDB connection check warning:", clean);
    lastCheckedAt = Date.now();
    mongoReadyCached = false;
    lastMongoError = /SSL alert number 80|tlsv1 alert internal error/i.test(clean)
      ? "MongoDB Atlas TLS rejected connection (add 0.0.0.0/0 under Atlas Security -> Network Access)."
      : clean;
    return false;
  }
}

async function getNextSequence(db, sequenceName) {
  const result = await db.collection("counters").findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return result.seq;
}

module.exports = {
  getMongoDb,
  useMongo,
  getNextSequence,
  getLastError: () => lastMongoError,
  isConfigured: () => Boolean(MONGODB_URI())
};
