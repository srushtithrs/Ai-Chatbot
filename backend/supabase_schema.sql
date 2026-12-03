-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/lergkrsixpryhrczylny/sql)

CREATE EXTENSION IF NOT EXISTS pg_trgm;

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

-- ============================================================================
-- Supabase Postgres Performance Indexes (Foreign Keys, Composite, Partial,
-- Covering INCLUDE, Atomic Upsert Unique Keys & Trigram Search)
-- ============================================================================

-- Covering partial indexes on students for zero-heap-fetch profile lookups
CREATE INDEX IF NOT EXISTS students_email_cov_idx
    ON students (email)
    INCLUDE (student_id, name, username, phone, auth_provider, preferred_language, created_at)
    WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS students_username_cov_idx
    ON students (username)
    INCLUDE (student_id, name, email, phone, auth_provider, preferred_language, created_at)
    WHERE username IS NOT NULL;

-- Foreign key & composite ordering indexes for chat & quizzes
CREATE INDEX IF NOT EXISTS chat_sessions_student_created_idx
    ON chat_sessions (student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS chat_messages_session_msg_idx
    ON chat_messages (session_id, message_id ASC);

CREATE INDEX IF NOT EXISTS quiz_results_student_attempted_idx
    ON quiz_results (student_id, attempted_at DESC);

CREATE INDEX IF NOT EXISTS quiz_results_quiz_id_idx
    ON quiz_results (quiz_id);

-- Study Planner composite & partial pending-tasks indexes
CREATE INDEX IF NOT EXISTS study_tasks_student_order_idx
    ON study_tasks (student_id, completed ASC, due_date ASC, task_id DESC);

CREATE INDEX IF NOT EXISTS study_tasks_pending_idx
    ON study_tasks (student_id, priority, due_date)
    WHERE completed = FALSE;

-- Learning History composite + pg_trgm GIN indexes for fast .ilike searches
CREATE INDEX IF NOT EXISTS learning_history_student_created_idx
    ON learning_history (student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS learning_history_student_subject_status_idx
    ON learning_history (student_id, subject, status);

CREATE INDEX IF NOT EXISTS learning_history_topic_trgm_idx
    ON learning_history USING gin (topic gin_trgm_ops);

CREATE INDEX IF NOT EXISTS learning_history_subject_trgm_idx
    ON learning_history USING gin (subject gin_trgm_ops);

-- Topic Performance sorted & partial weak-topics (<50%) index
CREATE INDEX IF NOT EXISTS topic_performance_student_score_idx
    ON topic_performance (student_id, average_score ASC, last_studied DESC);

CREATE INDEX IF NOT EXISTS topic_performance_weak_idx
    ON topic_performance (student_id, average_score ASC)
    WHERE average_score < 50;

-- IEEE Research Assistant foreign key, ordering & atomic upsert unique index
CREATE INDEX IF NOT EXISTS research_search_history_student_created_idx
    ON research_search_history (student_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS saved_research_papers_student_ext_uniq
    ON saved_research_papers (student_id, external_id);

CREATE INDEX IF NOT EXISTS saved_research_papers_student_created_idx
    ON saved_research_papers (student_id, created_at DESC);

CREATE INDEX IF NOT EXISTS research_chat_history_student_created_idx
    ON research_chat_history (student_id, created_at ASC);

CREATE INDEX IF NOT EXISTS research_projects_student_created_idx
    ON research_projects (student_id, created_at DESC);
