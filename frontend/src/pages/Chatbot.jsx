import { useState } from "react";
import { sendMessage } from "../services/api";
import ChatMessage from "../components/ChatMessage";
import { Send, Bot } from "lucide-react";

function Chatbot() {
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("simple");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I am EduBot AI. What would you like to learn today?"
    }
  ]);

  const handleSend = async () => {
    if (!message.trim() || loading) return;

    const question = message.trim();

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setMessage("");
    setLoading(true);

    try {
      const data = await sendMessage(question, mode);
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch (error) {
      const errMsg =
        error.response?.data?.error ||
        "Sorry, something went wrong. Please check that the backend is running and your Gemini API key is configured.";
      setMessages((prev) => [...prev, { role: "assistant", text: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-page">
      <header className="chat-header">
        <Bot size={28} color="#3478f6" />
        <div>
          <h2>EduBot AI Tutor</h2>
          <p>Your personal learning assistant</p>
        </div>
      </header>

      <select value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="simple">Simple Explanation</option>
        <option value="detailed">Detailed Explanation</option>
        <option value="exam">Exam Preparation</option>
        <option value="beginner">Beginner Mode</option>
      </select>

      <div className="chat-messages">
        {messages.map((item, index) => (
          <ChatMessage key={index} role={item.role} text={item.text} />
        ))}

        {loading && <p className="thinking-text">EduBot AI is thinking...</p>}
      </div>

      <div className="chat-input">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Ask your academic question..."
        />

        <button onClick={handleSend} disabled={loading || !message.trim()}>
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

export default Chatbot;
