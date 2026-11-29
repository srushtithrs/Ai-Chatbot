import { useState } from "react";
import { addLearningHistory, generateQuiz } from "../services/api";
import { getSavedLanguage, LANGUAGE_OPTIONS } from "../data/languages";

const SAMPLE_TOPICS = [
  "Python Loops",
  "SQL Joins",
  "Java OOP",
  "Calculus & Algebra"
];

function Quiz() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [language, setLanguage] = useState(() => {
    const saved = getSavedLanguage();
    return saved === "auto" ? "english" : saved;
  });
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const runGenerate = async (selectedTopic) => {
    const cleanTopic = (selectedTopic ?? topic).trim();
    if (!cleanTopic) {
      setError("Please enter a quiz topic or click one of the quick topics above.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
    setSubmitted(false);
    setAnswers({});

    try {
      const data = await generateQuiz(cleanTopic, difficulty, 5, language);
      setQuestions(data.questions || []);
      if (data.notice) {
        setNotice(data.notice);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Unable to generate quiz.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    runGenerate();
  };

  const score = questions.reduce(
    (total, q, idx) => (answers[idx] === q.answerIndex ? total + 1 : total),
    0
  );

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    if (!localStorage.getItem("edubot_token") || questions.length === 0) return;

    const pct = Math.round((score / questions.length) * 100);
    const cleanTopic = topic.trim() || "General Practice";
    try {
      await addLearningHistory({
        subject: cleanTopic,
        topic: cleanTopic,
        study_duration: 10,
        quiz_score: pct,
        status: pct < 50 ? "needs_revision" : "completed",
        difficulty: difficulty === "easy" ? "beginner" : difficulty === "hard" ? "advanced" : "intermediate"
      });
      setNotice(`Saved quiz score (${pct}%) to AI Learning Memory.`);
    } catch {
      // Ignore background save error so quiz results still display
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>AI Quiz Generator</h2>
        <p className="muted-text">Test your understanding with practice MCQs</p>
      </div>

      <div className="preset-row">
        {SAMPLE_TOPICS.map((item) => (
          <button
            key={item}
            type="button"
            className="btn-secondary"
            onClick={() => {
              setTopic(item);
              runGenerate(item);
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <form onSubmit={handleGenerate} className="card inline-form">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Enter quiz topic (e.g., Python Loops, SQL Joins)..."
        />
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGE_OPTIONS.filter((l) => l.id !== "auto").map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Creating Quiz..." : "Generate Quiz"}
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-info">{notice}</div>}

      {questions.length > 0 && (
        <div className="quiz-list">
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="card quiz-card">
              <h4>
                {qIdx + 1}. {q.question}
              </h4>
              <div className="quiz-options">
                {q.options.map((opt, oIdx) => (
                  <label key={oIdx} className="quiz-option">
                    <input
                      type="radio"
                      name={`question-${qIdx}`}
                      checked={answers[qIdx] === oIdx}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                      }
                      disabled={submitted}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {submitted && (
                <p className="muted-text">
                  <strong>Answer:</strong> {q.options[q.answerIndex]} —{" "}
                  {q.explanation}
                </p>
              )}
            </div>
          ))}

          {!submitted ? (
            <button
              className="btn-primary"
              onClick={handleSubmitQuiz}
            >
              Submit Answers
            </button>
          ) : (
            <div className="card">
              <h3>
                Score: {score} / {questions.length}
              </h3>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Quiz;
