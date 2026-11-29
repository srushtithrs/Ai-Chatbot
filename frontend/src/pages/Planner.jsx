import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

function Planner() {
  const [tasks, setTasks] = useState([
    { id: 1, title: "Revise DBMS Normalization", subject: "DBMS", dueDate: "2026-12-01", done: false },
    { id: 2, title: "Practice 5 Python Recursion Problems", subject: "Python", dueDate: "2026-12-02", done: true }
  ]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");

  const addTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: title.trim(),
        subject: subject.trim() || "General",
        dueDate: dueDate || "No date",
        done: false
      }
    ]);
    setTitle("");
    setSubject("");
    setDueDate("");
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const removeTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Study Planner</h2>
        <p className="muted-text">Track your study schedule and upcoming deadlines</p>
      </div>

      <form onSubmit={addTask} className="card inline-form">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Study task..."
        />
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          <Plus size={18} />
          <span>Add Task</span>
        </button>
      </form>

      <div className="task-list">
        {tasks.map((task) => (
          <div key={task.id} className="card task-item">
            <label className="task-check">
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task.id)}
              />
              <span className={task.done ? "task-done" : ""}>
                {task.title} ({task.subject} • {task.dueDate})
              </span>
            </label>
            <button
              className="btn-secondary"
              onClick={() => removeTask(task.id)}
              aria-label="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Planner;
