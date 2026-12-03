const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const studentStore = require("../config/studentStore");
const mongo = require("../config/mongo");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const JWT_SECRET = () => process.env.JWT_SECRET || "edubot_dev_secret_change_me";
const FRONTEND_URL = () => process.env.FRONTEND_URL || "http://localhost:5173";

// In-memory OTP store: key -> { code, expiresAt }
const otpStore = new Map();

function signToken(student) {
  return jwt.sign(
    {
      student_id: student.student_id,
      email: student.email || null,
      username: student.username || null
    },
    JWT_SECRET(),
    { expiresIn: "7d" }
  );
}

function sanitizeStudent(student) {
  return {
    student_id: student.student_id,
    name: student.name,
    username: student.username || null,
    email: student.email || null,
    phone: student.phone || null,
    auth_provider: student.auth_provider || "local",
    preferred_language: student.preferred_language || "english"
  };
}

function handleDbError(res, error, fallbackMessage) {
  console.error(fallbackMessage, error);
  if (
    error.code === "ER_ACCESS_DENIED_ERROR" ||
    error.code === "ECONNREFUSED" ||
    error.code === "ER_BAD_DB_ERROR" ||
    error.code === "ENOTFOUND" ||
    error.name === "MongoServerSelectionError" ||
    error.name === "MongoNetworkError"
  ) {
    const mongoReason = !mongo.isConfigured()
      ? "MONGODB_URI is not set in Vercel Environment Variables (or backend/.env)."
      : mongo.getLastError() || "Check MONGODB_URI and Atlas Network Access (allow 0.0.0.0/0).";
    return res.status(503).json({
      error: `Database is not connected. ${mongoReason}`
    });
  }
  return res.status(500).json({ error: fallbackMessage });
}

function createOtp(key) {
  const code = String(crypto.randomInt(100000, 999999));
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000
  });
  return code;
}

function verifyOtp(key, code) {
  const entry = otpStore.get(key);
  if (!entry) return { ok: false, reason: "No verification code found. Please request a new code." };
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(key);
    return { ok: false, reason: "Verification code expired. Please request a new code." };
  }
  if (entry.code !== String(code).trim()) {
    return { ok: false, reason: "Invalid verification code." };
  }
  otpStore.delete(key);
  return { ok: true };
}

router.post("/register", async (req, res) => {
  try {
    const { name, username, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username ? username.trim().toLowerCase() : null;
    const cleanPhone = phone ? phone.trim() : null;

    const existing = await studentStore.findExisting({
      email: cleanEmail,
      username: cleanUsername,
      phone: cleanPhone
    });

    if (existing.length > 0) {
      return res.status(409).json({
        error: "An account with this email, username, or phone number already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await studentStore.createStudent({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      auth_provider: "local"
    });

    res.status(201).json({
      message: "Registration successful.",
      token: signToken(student),
      student: sanitizeStudent(student)
    });
  } catch (error) {
    handleDbError(res, error, "Unable to register student.");
  }
});

router.post("/login", async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || "").trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ error: "Username/Email and password are required." });
    }

    const student = await studentStore.findByIdentifier(loginId);

    if (!student) {
      return res.status(401).json({ error: "Invalid username/email or password." });
    }

    if (!student.password) {
      return res.status(401).json({
        error: `This account uses ${student.auth_provider || "another"} sign-in. Please use that option below.`
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username/email or password." });
    }

    res.json({
      message: "Login successful.",
      token: signToken(student),
      student: sanitizeStudent(student)
    });
  } catch (error) {
    handleDbError(res, error, "Unable to log in.");
  }
});

router.post("/phone/send-otp", (req, res) => {
  const phone = (req.body.phone || "").trim();
  const digits = phone.replace(/[^\d+]/g, "");

  if (digits.length < 8) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }

  const code = createOtp(`phone:${digits}`);
  console.log(`[EduBot OTP] Phone ${digits}: ${code}`);

  res.json({
    message: "Verification code sent to your phone number.",
    ...(process.env.NODE_ENV !== "production" ? { devOtp: code } : {})
  });
});

router.post("/phone/verify-otp", async (req, res) => {
  try {
    const digits = (req.body.phone || "").trim().replace(/[^\d+]/g, "");
    const code = req.body.otp || "";

    if (!digits || !code) {
      return res.status(400).json({ error: "Phone number and OTP are required." });
    }

    const check = verifyOtp(`phone:${digits}`, code);
    if (!check.ok) {
      return res.status(401).json({ error: check.reason });
    }

    let student = await studentStore.findByField("phone", digits);
    if (!student) {
      const defaultName = `Student ${digits.slice(-4)}`;
      student = await studentStore.createStudent({
        name: defaultName,
        phone: digits,
        auth_provider: "phone"
      });
    }

    res.json({
      message: "Phone login successful.",
      token: signToken(student),
      student: sanitizeStudent(student)
    });
  } catch (error) {
    handleDbError(res, error, "Unable to verify phone login.");
  }
});

router.post("/email/send-otp", (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const code = createOtp(`email:${email}`);
  console.log(`[EduBot OTP] Email ${email}: ${code}`);

  res.json({
    message: "Verification code sent to your email ID.",
    ...(process.env.NODE_ENV !== "production" ? { devOtp: code } : {})
  });
});

router.post("/email/verify-otp", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const code = req.body.otp || "";

    if (!email || !code) {
      return res.status(400).json({ error: "Email ID and verification code are required." });
    }

    const check = verifyOtp(`email:${email}`, code);
    if (!check.ok) {
      return res.status(401).json({ error: check.reason });
    }

    let student = await studentStore.findByField("email", email);
    if (!student) {
      const defaultName = email.split("@")[0];
      student = await studentStore.createStudent({
        name: defaultName,
        email,
        auth_provider: "email"
      });
    }

    res.json({
      message: "Email login successful.",
      token: signToken(student),
      student: sanitizeStudent(student)
    });
  } catch (error) {
    handleDbError(res, error, "Unable to verify email login.");
  }
});

router.get("/github", (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const message = encodeURIComponent(
      "GitHub login requires GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in backend/.env."
    );
    return res.redirect(`${FRONTEND_URL()}/login?error=${message}`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    scope: "read:user user:email"
  });
  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

router.get("/github/callback", async (req, res) => {
  try {
    const { code } = req.query;
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!code || !clientId || !clientSecret) {
      const message = encodeURIComponent("GitHub authorization failed or is not configured.");
      return res.redirect(`${FRONTEND_URL()}/login?error=${message}`);
    }

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code
      })
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      const message = encodeURIComponent("Could not obtain GitHub access token.");
      return res.redirect(`${FRONTEND_URL()}/login?error=${message}`);
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": "EduBot-AI"
      }
    });
    const ghUser = await userRes.json();

    let ghEmail = ghUser.email ? ghUser.email.toLowerCase() : null;
    if (!ghEmail) {
      const emailsRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "User-Agent": "EduBot-AI"
        }
      });
      const emails = await emailsRes.json();
      if (Array.isArray(emails)) {
        const primary = emails.find((e) => e.primary && e.verified) || emails[0];
        ghEmail = primary ? primary.email.toLowerCase() : null;
      }
    }

    const ghUsername = (ghUser.login || `gh_${ghUser.id}`).toLowerCase();
    const ghName = ghUser.name || ghUser.login || "GitHub Student";

    let student = await studentStore.findByGithub({ username: ghUsername, email: ghEmail });
    if (!student) {
      student = await studentStore.createStudent({
        name: ghName,
        username: ghUsername,
        email: ghEmail,
        auth_provider: "github"
      });
    }

    const token = signToken(student);
    const payload = encodeURIComponent(JSON.stringify(sanitizeStudent(student)));
    return res.redirect(`${FRONTEND_URL()}/login?token=${encodeURIComponent(token)}&student=${payload}`);
  } catch (error) {
    console.error("GitHub OAuth error:", error);
    const message = encodeURIComponent("GitHub login failed. Please check backend logs and database setup.");
    return res.redirect(`${FRONTEND_URL()}/login?error=${message}`);
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const student = await studentStore.findByField("student_id", req.user.student_id);

    if (!student) {
      return res.status(404).json({ error: "Student not found." });
    }

    res.json({ student });
  } catch (error) {
    handleDbError(res, error, "Unable to fetch profile.");
  }
});

router.patch("/preferences", authMiddleware, async (req, res) => {
  try {
    const allowed = ["english", "kannada", "hindi", "auto"];
    const lang = String(req.body.preferred_language || "").toLowerCase();

    if (!allowed.includes(lang)) {
      return res.status(400).json({ error: "Unsupported language preference." });
    }

    const updated = await studentStore.updatePreferredLanguage(req.user.student_id, lang);
    res.json({
      message: "Language preference saved.",
      student: sanitizeStudent(updated)
    });
  } catch (error) {
    handleDbError(res, error, "Unable to save language preference.");
  }
});

module.exports = router;
