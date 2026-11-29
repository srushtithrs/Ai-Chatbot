import { useState } from "react";
import { Mail, Send } from "lucide-react";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="page-container auth-wrapper">
      <div className="card auth-card">
        <div className="auth-header">
          <h2>Contact Us</h2>
          <p className="muted-text">Questions or feedback about EduBot AI? Send us a message.</p>
        </div>

        {sent && (
          <div className="alert-info">
            Thank you! Your message has been recorded.
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Your Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </label>

          <label>
            Email ID
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              required
            />
          </label>

          <label>
            Message
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              required
            />
          </label>

          <button type="submit" className="btn-primary">
            <Send size={16} />
            <span>Send Message</span>
          </button>
        </form>

        <p className="muted-text" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18 }}>
          <Mail size={16} color="#38bdf8" />
          <span>support@edubot-ai.local</span>
        </p>
      </div>
    </div>
  );
}

export default Contact;
