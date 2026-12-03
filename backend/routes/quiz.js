const express = require("express");
const pool = require("../config/db");
const { getMongoDb, getNextSequence } = require("../config/mongo");
const studentStore = require("../config/studentStore");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const PRACTICE_BANK = {
  python: [
    {
      question: "Which keyword is used to exit a loop prematurely in Python?",
      options: ["stop", "break", "exit", "continue"],
      answerIndex: 1,
      explanation: "`break` immediately terminates the innermost `for` or `while` loop."
    },
    {
      question: "What does `range(1, 5)` produce in a Python `for` loop?",
      options: ["1, 2, 3, 4, 5", "0, 1, 2, 3, 4", "1, 2, 3, 4", "2, 3, 4, 5"],
      answerIndex: 2,
      explanation: "`range(start, stop)` includes `start` (1) and stops before `stop` (5)."
    },
    {
      question: "Which statement skips the rest of the current iteration and jumps to the next one?",
      options: ["pass", "skip", "continue", "return"],
      answerIndex: 2,
      explanation: "`continue` skips remaining statements in the current loop cycle and starts the next iteration."
    },
    {
      question: "Which Python data type is immutable?",
      options: ["list", "dict", "set", "tuple"],
      answerIndex: 3,
      explanation: "Tuples cannot be modified after creation, unlike lists, dicts, and sets."
    },
    {
      question: "What is the output of `len([10, 20, 30])`?",
      options: ["2", "3", "30", "Error"],
      answerIndex: 1,
      explanation: "`len()` returns the total number of items in the list, which is 3."
    }
  ],
  sql: [
    {
      question: "Which SQL JOIN returns only rows that have matching values in both tables?",
      options: ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL OUTER JOIN"],
      answerIndex: 2,
      explanation: "`INNER JOIN` keeps only records where the join condition matches in both tables."
    },
    {
      question: "Which SQL clause is used to filter grouped rows after `GROUP BY`?",
      options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
      answerIndex: 1,
      explanation: "`HAVING` filters aggregated groups created by `GROUP BY`, whereas `WHERE` filters individual rows."
    },
    {
      question: "Which key uniquely identifies each row in a relational database table?",
      options: ["Foreign Key", "Primary Key", "Composite Index", "Check Constraint"],
      answerIndex: 1,
      explanation: "A Primary Key uniquely identifies every record and cannot contain NULL values."
    },
    {
      question: "What does `SELECT DISTINCT` do?",
      options: ["Sorts rows ascending", "Removes duplicate values from the result", "Deletes duplicate rows from the table", "Counts NULL values"],
      answerIndex: 1,
      explanation: "`DISTINCT` returns only unique values in the query output without modifying stored rows."
    },
    {
      question: "In DBMS normalization, removing partial dependencies on a composite key achieves which normal form?",
      options: ["1NF", "2NF", "3NF", "BCNF"],
      answerIndex: 1,
      explanation: "Second Normal Form (2NF) requires the table to be in 1NF and free of partial dependencies."
    }
  ],
  java: [
    {
      question: "Which keyword is used to inherit a class in Java?",
      options: ["implements", "inherits", "extends", "super"],
      answerIndex: 2,
      explanation: "Classes use `extends` to inherit from a superclass in Java."
    },
    {
      question: "What is the entry point method signature for a standalone Java program?",
      options: ["public void main()", "public static void main(String[] args)", "static main(String args)", "void start()"],
      answerIndex: 1,
      explanation: "The JVM looks for `public static void main(String[] args)` to start execution."
    },
    {
      question: "Which OOP concept allows multiple methods with the same name but different parameters?",
      options: ["Encapsulation", "Method Overloading", "Abstraction", "Inheritance"],
      answerIndex: 1,
      explanation: "Method overloading defines multiple methods with the same name and distinct parameter lists."
    },
    {
      question: "Which collection stores unique elements with no duplicates?",
      options: ["ArrayList", "LinkedList", "HashSet", "Vector"],
      answerIndex: 2,
      explanation: "`HashSet` implements the `Set` interface and rejects duplicate elements."
    },
    {
      question: "Which keyword prevents a variable from being reassigned in Java?",
      options: ["static", "const", "final", "private"],
      answerIndex: 2,
      explanation: "Declaring a variable `final` makes its reference or primitive value constant after assignment."
    }
  ],
  maths: [
    {
      question: "What is the derivative of $x^3$ with respect to $x$?",
      options: ["3x", "3x^2", "x^2", "2x^3"],
      answerIndex: 1,
      explanation: "By the power rule, d/dx(x^n) = n*x^(n-1), so d/dx(x^3) = 3x^2."
    },
    {
      question: "What are the roots of x^2 - 5x + 6 = 0?",
      options: ["1 and 6", "2 and 3", "-2 and -3", "5 and 1"],
      answerIndex: 1,
      explanation: "Factoring gives (x - 2)(x - 3) = 0, so x = 2 and x = 3."
    },
    {
      question: "What is the value of sin(90°) in degrees?",
      options: ["0", "0.5", "1", "-1"],
      answerIndex: 2,
      explanation: "At 90 degrees on the unit circle, the y-coordinate (sine) equals 1."
    },
    {
      question: "If a fair 6-sided die is rolled once, what is the probability of getting an even number?",
      options: ["1/6", "1/3", "1/2", "2/3"],
      answerIndex: 2,
      explanation: "There are 3 even outcomes (2, 4, 6) out of 6 total outcomes, so 3/6 = 1/2."
    },
    {
      question: "What is the determinant of the 2x2 matrix [[2, 1], [3, 4]]?",
      options: ["5", "11", "8", "3"],
      answerIndex: 0,
      explanation: "For [[a, b], [c, d]], det = ad - bc = (2*4) - (1*3) = 8 - 3 = 5."
    }
  ]
};

function buildFallbackQuestions(topic, difficulty, count) {
  const lower = topic.toLowerCase();
  if (lower.includes("python")) return PRACTICE_BANK.python.slice(0, count);
  if (lower.includes("sql") || lower.includes("dbms") || lower.includes("database")) {
    return PRACTICE_BANK.sql.slice(0, count);
  }
  if (lower.includes("java")) return PRACTICE_BANK.java.slice(0, count);
  if (lower.includes("math") || lower.includes("calc") || lower.includes("algebra")) {
    return PRACTICE_BANK.maths.slice(0, count);
  }

  const cleanTopic = topic.trim();
  const templates = [
    {
      question: `(${difficulty}) Which approach is best when learning core concepts of ${cleanTopic}?`,
      options: [
        "Memorizing without practicing examples",
        "Breaking the topic into definitions, examples, and practice problems",
        "Skipping fundamentals and starting with edge cases",
        "Ignoring error feedback"
      ],
      answerIndex: 1,
      explanation: `Mastering ${cleanTopic} works best by pairing definitions with hands-on examples.`
    },
    {
      question: `When solving a ${difficulty}-level problem in ${cleanTopic}, what should you verify first?`,
      options: [
        "The given inputs, constraints, and expected output",
        "Only the final answer without steps",
        "Unrelated formulas from another subject",
        "Formatting before understanding the problem"
      ],
      answerIndex: 0,
      explanation: "Identifying constraints and expected output prevents common mistakes."
    },
    {
      question: `Which habit helps retain ${cleanTopic} concepts for exams?`,
      options: [
        "Reading once right before the exam",
        "Active recall through short quizzes and spaced revision",
        "Avoiding practice questions",
        "Copying notes word for word without testing yourself"
      ],
      answerIndex: 1,
      explanation: "Active recall with MCQs strengthens long-term memory."
    },
    {
      question: `If you get stuck on a tricky question in ${cleanTopic}, what is the recommended next step?`,
      options: [
        "Break it into smaller sub-steps and test a simple case",
        "Give up on the whole chapter",
        "Guess randomly without reviewing the explanation",
        "Skip reviewing why an option was wrong"
      ],
      answerIndex: 0,
      explanation: "Testing a small example reveals the underlying pattern quickly."
    },
    {
      question: `What confirms true understanding of ${cleanTopic}?`,
      options: [
        "Recognizing the chapter title",
        "Being able to explain it simply and solve unseen variations",
        "Highlighting every line in a textbook",
        "Reading someone else's summary once"
      ],
      answerIndex: 1,
      explanation: "Teaching a concept simply and solving new variations shows real mastery."
    }
  ];
  return templates.slice(0, count);
}

function extractQuestionsJson(rawText) {
  const cleaned = rawText.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI response did not contain a JSON array.");
  }
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Generated quiz was empty.");
  }
  return parsed;
}

router.get("/", async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const quizzes = await db
        .collection("quizzes")
        .find({}, { projection: { _id: 0, quiz_id: 1, title: 1, subject: 1, difficulty: 1, created_at: 1 } })
        .sort({ created_at: -1 })
        .toArray();
      return res.json({ quizzes });
    }

    const [quizzes] = await pool.query(
      "SELECT quiz_id, title, subject, difficulty, created_at FROM quizzes ORDER BY created_at DESC"
    );
    res.json({ quizzes });
  } catch (error) {
    console.error("Quiz fetch error:", error);
    res.status(500).json({ error: "Unable to fetch quizzes." });
  }
});

router.post("/generate", async (req, res) => {
  const { topic, difficulty = "medium", count = 5, language = "english" } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Please provide a quiz topic." });
  }

  const safeCount = Math.min(Math.max(Number(count) || 5, 1), 10);
  const { getGeminiApiKey, generateWithGemini } = require("../utils/geminiClient");

  if (!getGeminiApiKey()) {
    const questions = buildFallbackQuestions(topic, difficulty, safeCount);
    return res.json({
      topic,
      difficulty,
      language,
      source: "practice-bank",
      notice:
        "Generated from the built-in practice bank. Add GEMINI_API_KEY in backend/.env for custom multilingual AI-generated questions.",
      questions
    });
  }

  try {
    const langInstruction =
      language === "kannada"
        ? "Write the questions, options, and explanations in Kannada (ಕನ್ನಡ) while keeping code syntax in English."
        : language === "hindi"
        ? "Write the questions, options, and explanations in Hindi (हिन्दी) while keeping code syntax in English."
        : "Write in clear English.";

    const result = await generateWithGemini(`
        Generate ${safeCount} multiple-choice practice questions on "${topic}" at "${difficulty}" difficulty.
        ${langInstruction}
        Return ONLY a valid JSON array of objects with fields:
        "question" (string), "options" (array of 4 strings), "answerIndex" (number 0-3), "explanation" (string).
      `);

    const questions = extractQuestionsJson(result.text || "");
    return res.json({ topic, difficulty, language, model: result.model, source: "gemini", questions });
  } catch (error) {
    console.error("Quiz generation error (falling back to practice bank):", error);
    const questions = buildFallbackQuestions(topic, difficulty, safeCount);
    return res.json({
      topic,
      difficulty,
      source: "practice-bank",
      notice:
        "Gemini AI could not be reached right now, so built-in practice questions were loaded instead.",
      questions
    });
  }
});

router.post("/results", authMiddleware, async (req, res) => {
  try {
    const { quiz_id, score, total_marks } = req.body;
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const result_id = await getNextSequence(db, "result_id");
      await db.collection("quiz_results").insertOne({
        result_id,
        student_id: Number(req.user.student_id),
        quiz_id: Number(quiz_id),
        score,
        total_marks,
        attempted_at: new Date()
      });
      return res.status(201).json({ result_id });
    }

    const [result] = await pool.query(
      "INSERT INTO quiz_results (student_id, quiz_id, score, total_marks) VALUES (?, ?, ?, ?)",
      [req.user.student_id, quiz_id, score, total_marks]
    );
    res.status(201).json({ result_id: result.insertId });
  } catch (error) {
    console.error("Quiz result save error:", error);
    res.status(500).json({ error: "Unable to save quiz result." });
  }
});

module.exports = router;
