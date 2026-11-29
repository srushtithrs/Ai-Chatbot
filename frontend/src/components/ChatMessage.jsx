import ReactMarkdown from "react-markdown";
import { Bot, User } from "lucide-react";

function ChatMessage({ role, text }) {
  return (
    <div className={`message ${role}`}>
      <div className="message-avatar">
        {role === "assistant" ? <Bot size={20} /> : <User size={20} />}
      </div>
      <div className="message-content">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>
    </div>
  );
}

export default ChatMessage;
