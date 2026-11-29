import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { sendMessage } from "../services/api";
import { Sparkles } from "lucide-react";

const TOOL_CONFIG = {
  pdf: {
    title: "PDF Assistant",
    subtitle: "Paste text or upload a .txt/.pdf summary prompt to analyze study material.",
    placeholder: "Paste chapter text or ask a question about your PDF...",
    mode: "detailed",
    presets: [
      "Summarize these lecture notes into 5 key points",
      "Create exam flashcards from this topic",
      "Explain the hardest concept in simple words"
    ]
  },
  coding: {
    title: "Coding Assistant",
    subtitle: "Learn C, Java, Python, debug errors, and understand algorithms step by step.",
    placeholder: "Paste your code or ask a programming question...",
    mode: "detailed",
    presets: [
      "Write a Java program to check prime numbers",
      "Explain recursion in Python with an example",
      "Explain pointers in C in simple words"
    ]
  },
  maths: {
    title: "Maths Solver",
    subtitle: "Get step-by-step explanations for algebra, calculus, matrices, and probability.",
    placeholder: "Enter a maths problem (e.g., Integrate x^2 + 3x dx)...",
    mode: "detailed",
    presets: [
      "Differentiate (3x^2 + 5x) step by step",
      "Solve the quadratic equation x^2 - 7x + 12 = 0",
      "Explain Bayes theorem with a simple example"
    ]
  },
  career: {
    title: "Career Guidance",
    subtitle: "Explore tech career paths, learning roadmaps, and interview preparation.",
    placeholder: "Ask about a career path or skill roadmap...",
    mode: "simple",
    presets: [
      "Create a 3-month roadmap for Full Stack Development",
      "Skills needed for an AI / ML Engineer internship",
      "How to prepare for technical coding interviews"
    ]
  }
};

function FeatureTool({ toolKey }) {
  const config = TOOL_CONFIG[toolKey] || TOOL_CONFIG.coding;
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRun = async (textToSend) => {
    const query = (textToSend ?? prompt).trim();
    if (!query || loading) return;

    setLoading(true);
    setError("");
    try {
      const data = await sendMessage(`[${config.title}] ${query}`, config.mode);
      setAnswer(data.reply);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Unable to reach EduBot AI backend. Check GEMINI_API_KEY in backend/.env."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>{config.title}</h2>
        <p className="muted-text">{config.subtitle}</p>
      </div>

      <div className="preset-row">
        {config.presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className="btn-secondary"
            onClick={() => {
              setPrompt(preset);
              handleRun(preset);
            }}
          >
            {preset}
          </button>
        ))}
      </div>

      <form
        className="card inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleRun();
        }}
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={config.placeholder}
        />
        <button type="submit" className="btn-primary" disabled={loading || !prompt.trim()}>
          <Sparkles size={17} />
          <span>{loading ? "Thinking..." : "Ask EduBot AI"}</span>
        </button>
      </form>

      {error && <div className="alert-error">{error}</div>}

      {answer && (
        <div className="card markdown-body">
          <ReactMarkdown>{answer}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}

export default FeatureTool;
