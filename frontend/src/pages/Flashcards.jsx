import { useState } from "react";
import { RotateCw, ChevronLeft, ChevronRight, Layers } from "lucide-react";

const DECKS = {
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
  const deckNames = Object.keys(DECKS);
  const [deck, setDeck] = useState(deckNames[0]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = DECKS[deck];
  const current = cards[index];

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

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>AI Flashcards</h2>
        <p className="muted-text">Click a card to flip and revise key concepts quickly</p>
      </div>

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
