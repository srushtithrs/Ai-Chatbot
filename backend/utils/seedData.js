const DEMO_PASSWORD_HASH = "$2b$10$m.Ay5kyKYXaqggB054j4EeFYIrXC3O628RFYIINML1j7HB6Cna/Sm"; // Password@123

const SEED_STUDENTS = [
  {
    name: "Student Demo",
    username: "student",
    email: "student@edubot.ai",
    phone: "+919876543210",
    password: DEMO_PASSWORD_HASH,
    auth_provider: "local",
    preferred_language: "english"
  },
  {
    name: "Ananya Rao",
    username: "ananya",
    email: "ananya@edubot.ai",
    phone: "+919845011223",
    password: DEMO_PASSWORD_HASH,
    auth_provider: "local",
    preferred_language: "kannada"
  },
  {
    name: "Rohan Verma",
    username: "rohan",
    email: "rohan@edubot.ai",
    phone: "+919880223344",
    password: DEMO_PASSWORD_HASH,
    auth_provider: "local",
    preferred_language: "hindi"
  },
  {
    name: "Kavya Nair",
    username: "kavya",
    email: "kavya@edubot.ai",
    phone: "+919901334455",
    password: DEMO_PASSWORD_HASH,
    auth_provider: "local",
    preferred_language: "english"
  }
];

const SEED_QUIZZES = [
  { title: "Python Loops & Functions", subject: "Python", difficulty: "easy" },
  { title: "DBMS Normalization & SQL Joins", subject: "DBMS & SQL", difficulty: "medium" },
  { title: "Trees & Dynamic Programming", subject: "DSA", difficulty: "hard" },
  { title: "Machine Learning Foundations", subject: "AIML", difficulty: "medium" }
];

function getSeedDetailsForUsername(username) {
  if (username === "student") {
    return {
      learningHistory: [
        { subject: "DBMS & SQL", topic: "BCNF Normalization", study_duration: 45, quiz_score: 42, status: "needs_revision", difficulty: "intermediate", daysAgo: 4 },
        { subject: "DSA", topic: "Dynamic Programming", study_duration: 50, quiz_score: 46, status: "needs_revision", difficulty: "advanced", daysAgo: 3 },
        { subject: "Python", topic: "List Comprehensions", study_duration: 35, quiz_score: 92, status: "completed", difficulty: "beginner", daysAgo: 2 },
        { subject: "DBMS & SQL", topic: "Inner & Left Joins", study_duration: 40, quiz_score: 85, status: "completed", difficulty: "intermediate", daysAgo: 1 },
        { subject: "AIML", topic: "Gradient Descent Basics", study_duration: 30, quiz_score: 68, status: "in_progress", difficulty: "intermediate", daysAgo: 0 }
      ],
      topicPerformance: [
        { subject: "DBMS & SQL", topic: "BCNF Normalization", total_attempts: 2, average_score: 42 },
        { subject: "DSA", topic: "Dynamic Programming", total_attempts: 1, average_score: 46 },
        { subject: "AIML", topic: "Gradient Descent Basics", total_attempts: 1, average_score: 68 },
        { subject: "DBMS & SQL", topic: "Inner & Left Joins", total_attempts: 2, average_score: 85 },
        { subject: "Python", topic: "List Comprehensions", total_attempts: 3, average_score: 92 }
      ],
      studyTasks: [
        { task_name: "Revise Functional Dependencies & BCNF", subject: "DBMS & SQL", topic: "BCNF Normalization", dueOffsetDays: 1, scheduled_time: "06:30 PM", duration_minutes: 45, priority: "high", completed: false },
        { task_name: "Solve 4 Knapsack & Coin Change Problems", subject: "DSA", topic: "Dynamic Programming", dueOffsetDays: 2, scheduled_time: "08:00 PM", duration_minutes: 60, priority: "high", completed: false },
        { task_name: "Review Gradient Descent Learning Rate Effects", subject: "AIML", topic: "Gradient Descent Basics", dueOffsetDays: 3, scheduled_time: "05:00 PM", duration_minutes: 30, priority: "medium", completed: false },
        { task_name: "Complete SQL Join Practice Sheet", subject: "DBMS & SQL", topic: "Inner & Left Joins", dueOffsetDays: -1, scheduled_time: "07:00 PM", duration_minutes: 30, priority: "low", completed: true }
      ],
      chatSessions: [
        {
          title: "Explain DBMS BCNF in simple words",
          messages: [
            { role: "user", content: "Explain DBMS BCNF in simple words with an example." },
            { role: "assistant", content: "Boyce-Codd Normal Form (BCNF) strengthens 3NF: for every non-trivial dependency X -> Y, X must be a superkey. Example: if a course-instructor mapping lets an instructor determine a subject even when instructor is not a superkey, split it into two tables to eliminate redundancy." }
          ]
        }
      ],
      ieeeSearches: [
        { query_text: "Artificial Intelligence", category: "Artificial Intelligence", results_count: 1, source: "demo" },
        { query_text: "Federated Machine Learning", category: "Machine Learning", results_count: 1, source: "demo" }
      ],
      savedPapers: [
        {
          external_id: "DEMO-IEEE-2024-AI-ATT",
          title: "[DEMO DATA] Smart Campus Attendance Automation Using Edge Computer Vision and Liveness Verification",
          authors: "Demo Record — R. K. Sharma, A. Nair",
          publication_name: "IEEE Access (Demo Sample)",
          publication_year: 2024,
          publication_type: "Journals",
          subject: "Artificial Intelligence",
          abstract_text: "DEMO RECORD FOR UI TESTING ONLY. Illustrates a lightweight facial embedding pipeline paired with anti-spoofing depth cues for classroom attendance tracking on low-power edge devices.",
          doi: "DEMO/10.0000/edubot.2024.001",
          ieee_url: "https://ieeexplore.ieee.org/",
          access_type: "DEMO SAMPLE",
          is_demo: true
        }
      ],
      researchProjects: [
        {
          title: "Multilingual AI Academic Companion for Engineering Students",
          domain: "AIML",
          problem_statement: "Students struggle with dense technical PDFs and English-only study assistants.",
          technologies: "React, Node.js, Express, MongoDB, Gemini AI",
          objectives: "Provide multilingual explanations, weak-topic detection, and IEEE PDF analysis.",
          report_markdown: "> **AI-GENERATED DRAFT** — Review and add verified evaluation results before submission.\n\n# Multilingual AI Academic Companion for Engineering Students\n\n## Abstract\nDraft IEEE project report covering adaptive tutoring, Learning Memory analytics, and IEEE paper summarization."
        }
      ]
    };
  }

  if (username === "ananya") {
    return {
      learningHistory: [
        { subject: "Python", topic: "Decorators & Generators", study_duration: 40, quiz_score: 88, status: "completed", difficulty: "intermediate", daysAgo: 2 },
        { subject: "AIML", topic: "Convolutional Neural Networks", study_duration: 55, quiz_score: 76, status: "completed", difficulty: "advanced", daysAgo: 1 }
      ],
      topicPerformance: [
        { subject: "AIML", topic: "Convolutional Neural Networks", total_attempts: 1, average_score: 76 },
        { subject: "Python", topic: "Decorators & Generators", total_attempts: 2, average_score: 88 }
      ],
      studyTasks: [
        { task_name: "Train MNIST CNN Baseline in PyTorch", subject: "AIML", topic: "Convolutional Neural Networks", dueOffsetDays: 2, scheduled_time: "07:00 PM", duration_minutes: 45, priority: "high", completed: false }
      ],
      chatSessions: [],
      ieeeSearches: [{ query_text: "Deep Learning", category: "Deep Learning", results_count: 1, source: "demo" }],
      savedPapers: [],
      researchProjects: []
    };
  }

  if (username === "rohan") {
    return {
      learningHistory: [
        { subject: "Networking", topic: "TCP Congestion Control", study_duration: 35, quiz_score: 48, status: "needs_revision", difficulty: "intermediate", daysAgo: 3 },
        { subject: "Java", topic: "Multithreading & Executors", study_duration: 45, quiz_score: 82, status: "completed", difficulty: "intermediate", daysAgo: 1 }
      ],
      topicPerformance: [
        { subject: "Networking", topic: "TCP Congestion Control", total_attempts: 1, average_score: 48 },
        { subject: "Java", topic: "Multithreading & Executors", total_attempts: 2, average_score: 82 }
      ],
      studyTasks: [
        { task_name: "Review TCP Slow Start & AIMD Graph", subject: "Networking", topic: "TCP Congestion Control", dueOffsetDays: 1, scheduled_time: "06:00 PM", duration_minutes: 30, priority: "high", completed: false }
      ],
      chatSessions: [],
      ieeeSearches: [{ query_text: "Internet of Things", category: "Internet of Things", results_count: 1, source: "demo" }],
      savedPapers: [],
      researchProjects: []
    };
  }

  return {
    learningHistory: [
      { subject: "Maths", topic: "Bayes Theorem & Conditional Probability", study_duration: 40, quiz_score: 90, status: "completed", difficulty: "intermediate", daysAgo: 1 }
    ],
    topicPerformance: [
      { subject: "Maths", topic: "Bayes Theorem & Conditional Probability", total_attempts: 1, average_score: 90 }
    ],
    studyTasks: [
      { task_name: "Practice Eigenvalues & Matrix Diagonalization", subject: "Maths", topic: "Linear Algebra", dueOffsetDays: 2, scheduled_time: "05:30 PM", duration_minutes: 40, priority: "medium", completed: false }
    ],
    chatSessions: [],
    ieeeSearches: [],
    savedPapers: [],
    researchProjects: []
  };
}

module.exports = {
  SEED_STUDENTS,
  SEED_QUIZZES,
  getSeedDetailsForUsername
};
