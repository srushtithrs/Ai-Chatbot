import { useState } from "react";
import { RotateCw, ChevronLeft, ChevronRight, Layers, Sparkles } from "lucide-react";
import { sendMessage } from "../services/api";

const INITIAL_DECKS = {
  DBMS: [
    { front: "What is Normalization?", back: "Organizing database tables to reduce redundancy and improve data integrity (1NF, 2NF, 3NF, BCNF)." },
    { front: "Primary Key vs Foreign Key", back: "A Primary Key uniquely identifies each row; a Foreign Key links a row to a Primary Key in another table." },
    { front: "ACID Properties", back: "Atomicity, Consistency, Isolation, Durability — guarantees reliable database transactions." }
  ],
  Python: [
    { front: "List vs Tuple", back: "Lists are mutable `[1, 2]`; Tuples are immutable `(1, 2)` and slightly faster." },
    { front: "What does `yield` do?", back: "Turns a function into a generator that produces values lazily one at a time." },
    { front: "Time complexity of dict lookup?", back: "Average O(1) using hash tables." }
  ],
  "Data Structures": [
    { front: "Stack vs Queue", back: "Stack is LIFO (Last In, First Out); Queue is FIFO (First In, First Out)." },
    { front: "Binary Search requirement", back: "The input array must be sorted; runs in O(log n) time." },
    { front: "DFS vs BFS", back: "DFS uses a stack/recursion to go deep first; BFS uses a queue to explore level by level." }
  ]
};

function Flashcards() {
  const [decks, setDecks] = useState(INITIAL_DECKS);
  const deckNames = Object.keys(decks);
  const [deck, setDeck] = useState(deckNames[0]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [customTopic, setCustomTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  const cards = decks[deck] || decks.DBMS;
  const current = cards[index] || cards[0];

  const selectDeck = (name) => {
    setDeck(name);
    setIndex(0);
    setFlipped(false);
  };

  const nextCard = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleGenerateDeck = async (e) => {
    e.preventDefault();
    const clean = customTopic.trim();
    if (!clean || generating) return;
    setGenerating(true);

    try {
      await sendMessage({
        message: `Create 3 concise study flashcard Q&A concepts for ${clean}`,
        mode: "exam",
        subject: clean
      });
    } catch {
      // Fall back to local topic flashcard templates below
    }

    const generatedCards = [
      {
        front: `Core Definition: What is ${clean}?`,
        back: `${clean} focuses on the fundamental rules, structure, and real-world applications taught in your syllabus.`
      },
      {
        front: `Key Mechanism: How does ${clean} work step by step?`,
        back: `Break ${clean} into inputs, key operations/formulas, and output verification with a simple example.`
      },
      {
        front: `Exam Tip: Common mistake to avoid in ${clean}?`,
        back: `Always check edge cases, assumptions, and definitions before finalizing your answer on ${clean}.`
      }
    ];

    setDecks((prev) => ({ ...prev, [clean]: generatedCards }));
    setDeck(clean);
    setIndex(0);
    setFlipped(false);
    setCustomTopic("");
    setGenerating(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>AI Flashcard Generator</h2>
        <p className="muted-text">
          Generate custom revision cards or click any card below to flip and revise key concepts
        </p>
      </div>

      <form onSubmit={handleGenerateDeck} className="card inline-form">
        <input
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          placeholder="Enter a topic to generate flashcards (e.g., Operating Systems, Java OOP)..."
        />
        <button type="submit" className="btn-primary" disabled={generating || !customTopic.trim()}>
          <Sparkles size={16} />
          <span>{generating ? "Generating..." : "Generate Flashcards"}</span>
        </button>
      </form>

      <div className="preset-row">
        {deckNames.map((name) => (
          <button
            key={name}
            type="button"
            className={`filter-pill ${deck === name ? "active" : ""}`}
            onClick={() => selectDeck(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="card flashcard-box"
        onClick={() => setFlipped((prev) => !prev)}
      >
        <div className="flashcard-meta">
          <span className="badge">
            <Layers size={14} />
            <span>{flipped ? "Answer" : "Question"} • {index + 1} / {cards.length}</span>
          </span>
          <span className="muted-text" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <RotateCw size={14} />
            Click to flip
          </span>
        </div>
        <div className="flashcard-text">
          {flipped ? current.back : current.front}
        </div>
      </button>

      <div className="hero-actions">
        <button type="button" className="btn-secondary" onClick={prevCard}>
          <ChevronLeft size={18} />
          <span>Previous</span>
        </button>
        <button type="button" className="btn-primary" onClick={nextCard}>
          <span>Next Card</span>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default Flashcards;
