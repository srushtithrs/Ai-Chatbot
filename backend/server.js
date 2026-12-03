const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const chatRoutes = require("./routes/chat");
const quizRoutes = require("./routes/quiz");
const notesRoutes = require("./routes/notes");
const memoryRoutes = require("./routes/memory");
const ieeeRoutes = require("./routes/ieee");
const pool = require("./config/db");
const supabase = require("./config/supabase");
const studentStore = require("./config/studentStore");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /\.vercel\.app$/i.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to EduBot AI Backend!"
  });
});

app.get("/api/health", async (req, res) => {
  let mysqlStatus = "disconnected";
  try {
    await pool.query("SELECT 1");
    mysqlStatus = "connected";
  } catch {
    mysqlStatus = "disconnected";
  }

  let supabaseStatus = "not configured";
  if (supabase) {
    const ready = await studentStore.useSupabase();
    supabaseStatus = ready
      ? "connected (tables ready)"
      : "reachable (run backend/supabase_schema.sql in Supabase SQL Editor)";
  }

  res.json({
    status: "ok",
    mysql: mysqlStatus,
    supabase: supabaseStatus
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/learning-memory", memoryRoutes);
app.use("/api/ieee", ieeeRoutes);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
