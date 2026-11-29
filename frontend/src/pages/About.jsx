import { Bot, Cpu, Database, ShieldCheck } from "lucide-react";

function About() {
  const stack = [
    { icon: Bot, title: "Gemini AI Tutor", text: "Explains concepts in simple, detailed, beginner, and exam modes." },
    { icon: Cpu, title: "React + Vite Frontend", text: "Fast, responsive interface with interactive charts, Markdown, and tools." },
    { icon: Database, title: "MySQL Database", text: "Stores student accounts, chat history, quizzes, and study tasks." },
    { icon: ShieldCheck, title: "Secure Authentication", text: "Supports username/email password, Phone OTP, Email OTP, and GitHub." }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>About EduBot AI</h2>
        <p className="muted-text">
          Your personal AI learning companion built to help students learn, practice, and grow.
        </p>
      </div>

      <div className="feature-grid">
        {stack.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card feature-card">
            <Icon size={24} color="#38bdf8" />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default About;
