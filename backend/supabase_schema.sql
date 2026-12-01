-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/lergkrsixpryhrczylny/sql)

CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(60) UNIQUE,
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    password VARCHAR(255),
    auth_provider VARCHAR(30) DEFAULT 'local',
    preferred_language VARCHAR(20) DEFAULT 'english',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_sessions (
    session_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    title VARCHAR(200),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_messages (
    message_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizzes (
    quiz_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(200),
    subject VARCHAR(100),
    difficulty VARCHAR(30),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiz_results (
    result_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    quiz_id BIGINT NOT NULL REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
    score NUMERIC(5,2),
    total_marks NUMERIC(5,2),
    attempted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_tasks (
    task_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    task_name VARCHAR(200) NOT NULL,
    subject VARCHAR(100),
    topic VARCHAR(200),
    due_date DATE,
    scheduled_time VARCHAR(20),
    duration_minutes INT DEFAULT 30,
    priority VARCHAR(20) DEFAULT 'medium',
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_history (
    history_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    topic VARCHAR(200) NOT NULL,
    study_duration INT DEFAULT 30,
    quiz_score NUMERIC(5,2),
    status VARCHAR(30) DEFAULT 'completed',
    difficulty VARCHAR(20) DEFAULT 'intermediate',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topic_performance (
    perf_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    topic VARCHAR(200) NOT NULL,
    total_attempts INT DEFAULT 1,
    average_score NUMERIC(5,2) NOT NULL,
    last_studied TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (student_id, subject, topic)
);

CREATE TABLE IF NOT EXISTS research_search_history (
    search_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    query_text VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    results_count INT DEFAULT 0,
    source VARCHAR(30) DEFAULT 'demo',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_research_papers (
    paper_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    external_id VARCHAR(120),
    title VARCHAR(500) NOT NULL,
    authors VARCHAR(500),
    publication_name VARCHAR(255),
    publication_year INT,
    publication_type VARCHAR(80),
    subject VARCHAR(100),
    abstract_text TEXT,
    doi VARCHAR(150),
    ieee_url VARCHAR(500),
    access_type VARCHAR(80),
    is_demo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_chat_history (
    chat_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    mode VARCHAR(40) DEFAULT 'research',
    language VARCHAR(30) DEFAULT 'english',
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_projects (
    project_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    title VARCHAR(300) NOT NULL,
    domain VARCHAR(100),
    problem_statement TEXT,
    technologies VARCHAR(500),
    objectives TEXT,
    report_markdown TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Demo student account (password: Password@123)
INSERT INTO students (name, username, email, phone, password, auth_provider)
VALUES (
    'Student Demo',
    'student',
    'student@edubot.ai',
    '+919876543210',
    '$2b$10$m.Ay5kyKYXaqggB054j4EeFYIrXC3O628RFYIINML1j7HB6Cna/Sm',
    'local'
)
ON CONFLICT (username) DO NOTHING;
