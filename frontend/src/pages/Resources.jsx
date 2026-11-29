import { Link } from "react-router-dom";
import { BookOpen, Code2, Calculator, Database, ArrowRight } from "lucide-react";

const GUIDES = [
  {
    icon: Database,
    title: "DBMS & SQL Quick Reference",
    summary: "Normalization (1NF–BCNF), Joins (INNER, LEFT, RIGHT), Primary & Foreign Keys, ACID transactions.",
    tip: "Practice 5 SQL MCQs in Quiz Generator or ask AI Chatbot for real query examples.",
    to: "/quiz"
  },
  {
    icon: Code2,
    title: "C, Java & Python Cheatsheet",
    summary: "Loops, recursion, OOP pillars (Encapsulation, Inheritance, Polymorphism, Abstraction), and Big-O complexity.",
    tip: "Paste code into Coding Assistant for step-by-step debugging and explanations.",
    to: "/coding-assistant"
  },
  {
    icon: Calculator,
    title: "Engineering & Exam Maths Formulas",
    summary: "Derivatives, integration rules, quadratic equations, matrices, determinants, and Bayes probability.",
    tip: "Enter any equation in Maths Solver to view step-by-step derivations.",
    to: "/maths-solver"
  },
  {
    icon: BookOpen,
    title: "Exam Revision Strategy",
    summary: "Use active recall with Flashcards, summarize chapters with Notes Generator, and schedule blocks in Study Planner.",
    tip: "Short 25-minute focused study blocks with quick quizzes improve retention.",
    to: "/flashcards"
  }
];

function Resources() {
  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Study Resources & Guides</h2>
        <p className="muted-text">
          Quick reference notes, exam strategies, and shortcuts across EduBot AI modules
        </p>
      </div>

      <div className="feature-grid">
        {GUIDES.map(({ icon: Icon, title, summary, tip, to }) => (
          <div key={title} className="card feature-card">
            <Icon size={24} color="#38bdf8" />
            <h3>{title}</h3>
            <p>{summary}</p>
            <p className="muted-text" style={{ fontSize: "0.84rem" }}>
              <strong>Tip:</strong> {tip}
            </p>
            <Link to={to} className="text-link" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <span>Open Tool</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Resources;
