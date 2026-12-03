const pool = require("./db");
const { getMongoDb, useMongo, getNextSequence } = require("./mongo");

const STUDENT_COLUMNS = "student_id, name, username, email, phone, password, auth_provider, preferred_language, created_at";
const PUBLIC_COLUMNS = "student_id, name, username, email, phone, auth_provider, preferred_language, created_at";

const PUBLIC_PROJECTION = {
  _id: 0,
  student_id: 1,
  name: 1,
  username: 1,
  email: 1,
  phone: 1,
  auth_provider: 1,
  preferred_language: 1,
  created_at: 1
};

async function findExisting({ email, username, phone }) {
  if (await useMongo()) {
    const db = await getMongoDb();
    const orFilters = [];
    if (email) orFilters.push({ email });
    if (username) orFilters.push({ username });
    if (phone) orFilters.push({ phone });
    if (orFilters.length === 0) return [];
    const doc = await db.collection("students").findOne(
      { $or: orFilters },
      { projection: { _id: 0, student_id: 1 } }
    );
    return doc ? [doc] : [];
  }

  const [existing] = await pool.query(
    "SELECT student_id FROM students WHERE email = ? OR (username IS NOT NULL AND username = ?) OR (phone IS NOT NULL AND phone = ?)",
    [email, username, phone]
  );
  return existing;
}

async function createStudent({
  name,
  username = null,
  email = null,
  phone = null,
  password = null,
  auth_provider = "local"
}) {
  if (await useMongo()) {
    const db = await getMongoDb();
    const student_id = await getNextSequence(db, "student_id");
    const doc = {
      student_id,
      name,
      preferred_language: "english",
      auth_provider,
      created_at: new Date()
    };
    if (username) doc.username = username;
    if (email) doc.email = email;
    if (phone) doc.phone = phone;
    if (password) doc.password = password;

    await db.collection("students").insertOne(doc);
    return {
      student_id,
      name,
      username,
      email,
      phone,
      auth_provider,
      preferred_language: "english",
      created_at: doc.created_at,
      storage: "mongodb"
    };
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
  if (await useMongo()) {
    const db = await getMongoDb();
    return db.collection("students").findOne(
      { $or: [{ email: identifier }, { username: identifier }] },
      { projection: { _id: 0 } }
    );
  }

  const [rows] = await pool.query(
    `SELECT ${STUDENT_COLUMNS} FROM students WHERE email = ? OR username = ?`,
    [identifier, identifier]
  );
  return rows[0] || null;
}

async function findByField(field, value) {
  if (await useMongo()) {
    const db = await getMongoDb();
    const numericFields = new Set(["student_id"]);
    const queryVal = numericFields.has(field) ? Number(value) : value;
    return db.collection("students").findOne(
      { [field]: queryVal },
      { projection: PUBLIC_PROJECTION }
    );
  }

  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM students WHERE ${field} = ?`,
    [value]
  );
  return rows[0] || null;
}

async function findByGithub({ username, email }) {
  if (await useMongo()) {
    const db = await getMongoDb();
    const orFilters = [{ username }];
    if (email) orFilters.push({ email });
    return db.collection("students").findOne(
      { $or: orFilters },
      { projection: PUBLIC_PROJECTION }
    );
  }

  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM students WHERE username = ? OR (email IS NOT NULL AND email = ?)`,
    [username, email]
  );
  return rows[0] || null;
}

async function updatePreferredLanguage(studentId, preferredLanguage) {
  if (await useMongo()) {
    const db = await getMongoDb();
    const result = await db.collection("students").findOneAndUpdate(
      { student_id: Number(studentId) },
      { $set: { preferred_language: preferredLanguage } },
      { returnDocument: "after", projection: PUBLIC_PROJECTION }
    );
    return result;
  }

  await pool.query(
    "UPDATE students SET preferred_language = ? WHERE student_id = ?",
    [preferredLanguage, studentId]
  );
  return findByField("student_id", studentId);
}

module.exports = {
  useMongo,
  findExisting,
  createStudent,
  findByIdentifier,
  findByField,
  findByGithub,
  updatePreferredLanguage
};
