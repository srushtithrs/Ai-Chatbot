const pool = require("./db");
const supabase = require("./supabase");

const STUDENT_COLUMNS = "student_id, name, username, email, phone, password, auth_provider, preferred_language, created_at";
const PUBLIC_COLUMNS = "student_id, name, username, email, phone, auth_provider, preferred_language, created_at";

const NEGATIVE_CACHE_TTL_MS = 15000;
let supabaseReadyCached = null;
let lastCheckedAt = 0;

async function useSupabase() {
  if (!supabase) return false;
  if (supabaseReadyCached === true) return true;
  if (supabaseReadyCached === false && Date.now() - lastCheckedAt < NEGATIVE_CACHE_TTL_MS) {
    return false;
  }

  try {
    const { error } = await supabase.from("students").select("student_id").limit(1);
    lastCheckedAt = Date.now();
    if (error && error.code === "PGRST205") {
      supabaseReadyCached = false;
      return false;
    }
    supabaseReadyCached = !error;
    return supabaseReadyCached;
  } catch {
    lastCheckedAt = Date.now();
    supabaseReadyCached = false;
    return false;
  }
}

async function findExisting({ email, username, phone }) {
  if (await useSupabase()) {
    const filters = [`email.eq.${email}`];
    if (username) filters.push(`username.eq.${username}`);
    if (phone) filters.push(`phone.eq.${phone}`);
    const { data, error } = await supabase
      .from("students")
      .select("student_id")
      .or(filters.join(","))
      .limit(1);
    if (error) throw error;
    return data || [];
  }

  const [existing] = await pool.query(
    "SELECT student_id FROM students WHERE email = ? OR (username IS NOT NULL AND username = ?) OR (phone IS NOT NULL AND phone = ?)",
    [email, username, phone]
  );
  return existing;
}

async function createStudent({ name, username = null, email = null, phone = null, password = null, auth_provider = "local" }) {
  if (await useSupabase()) {
    const { data, error } = await supabase
      .from("students")
      .insert([{ name, username, email, phone, password, auth_provider }])
      .select(PUBLIC_COLUMNS)
      .single();
    if (error) throw error;
    return { ...data, storage: "supabase" };
  }

  const [result] = await pool.query(
    "INSERT INTO students (name, username, email, phone, password, auth_provider) VALUES (?, ?, ?, ?, ?, ?)",
    [name, username, email, phone, password, auth_provider]
  );
  return {
    student_id: result.insertId,
    name,
    username,
    email,
    phone,
    auth_provider,
    storage: "mysql"
  };
}

async function findByIdentifier(identifier) {
  if (await useSupabase()) {
    const { data, error } = await supabase
      .from("students")
      .select(STUDENT_COLUMNS)
      .or(`email.eq.${identifier},username.eq.${identifier}`)
      .limit(1);
    if (error) throw error;
    return data?.[0] || null;
  }

  const [rows] = await pool.query(
    `SELECT ${STUDENT_COLUMNS} FROM students WHERE email = ? OR username = ?`,
    [identifier, identifier]
  );
  return rows[0] || null;
}

async function findByField(field, value) {
  if (await useSupabase()) {
    const { data, error } = await supabase
      .from("students")
      .select(PUBLIC_COLUMNS)
      .eq(field, value)
      .limit(1);
    if (error) throw error;
    return data?.[0] || null;
  }

  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM students WHERE ${field} = ?`,
    [value]
  );
  return rows[0] || null;
}

async function findByGithub({ username, email }) {
  if (await useSupabase()) {
    const filters = [`username.eq.${username}`];
    if (email) filters.push(`email.eq.${email}`);
    const { data, error } = await supabase
      .from("students")
      .select(PUBLIC_COLUMNS)
      .or(filters.join(","))
      .limit(1);
    if (error) throw error;
    return data?.[0] || null;
  }

  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM students WHERE username = ? OR (email IS NOT NULL AND email = ?)`,
    [username, email]
  );
  return rows[0] || null;
}

async function updatePreferredLanguage(studentId, preferredLanguage) {
  if (await useSupabase()) {
    const { data, error } = await supabase
      .from("students")
      .update({ preferred_language: preferredLanguage })
      .eq("student_id", studentId)
      .select(PUBLIC_COLUMNS)
      .single();
    if (error) throw error;
    return data;
  }

  await pool.query(
    "UPDATE students SET preferred_language = ? WHERE student_id = ?",
    [preferredLanguage, studentId]
  );
  return findByField("student_id", studentId);
}

module.exports = {
  useSupabase,
  findExisting,
  createStudent,
  findByIdentifier,
  findByField,
  findByGithub,
  updatePreferredLanguage
};
