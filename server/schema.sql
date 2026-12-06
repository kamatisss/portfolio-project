-- Portfolio schema (PostgreSQL / Supabase)
-- Idempotent: safe to run on every server start.

CREATE TABLE IF NOT EXISTS users (
  user_id            SERIAL PRIMARY KEY,
  full_name          VARCHAR(150) NOT NULL,
  professional_title VARCHAR(150),
  bio                TEXT,
  email              VARCHAR(255) UNIQUE,
  phone_number       VARCHAR(50),
  github_profile     VARCHAR(255),
  linkedin_profile   VARCHAR(255),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  category_id   SERIAL PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL,
  category_slug VARCHAR(100) NOT NULL UNIQUE,
  description   TEXT,
  icon_class    VARCHAR(100),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS skills (
  skill_id          SERIAL PRIMARY KEY,
  category_id       INTEGER REFERENCES categories(category_id) ON DELETE SET NULL,
  skill_name        VARCHAR(100) NOT NULL,
  proficiency_level INTEGER CHECK (proficiency_level BETWEEN 0 AND 100),
  years_experience  NUMERIC(4,1),
  icon_url          VARCHAR(500),
  is_featured       BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS projects (
  project_id         SERIAL PRIMARY KEY,
  user_id            INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
  title              VARCHAR(200) NOT NULL,
  slug               VARCHAR(200) NOT NULL UNIQUE,
  summary            TEXT,
  full_description   TEXT,
  featured_image_url VARCHAR(500),
  is_featured        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_details (
  detail_id                SERIAL PRIMARY KEY,
  project_id               INTEGER NOT NULL UNIQUE REFERENCES projects(project_id) ON DELETE CASCADE,
  live_demo_url            VARCHAR(500),
  repository_url           VARCHAR(500),
  architecture_diagram_url VARCHAR(500),
  client_name              VARCHAR(200),
  completion_date          DATE,
  total_hours_spent        INTEGER,
  status                   VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS project_skills (
  project_skill_id SERIAL PRIMARY KEY,
  project_id       INTEGER NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  skill_id         INTEGER REFERENCES skills(skill_id) ON DELETE SET NULL,
  usage_role       VARCHAR(200),
  primary_language VARCHAR(100),
  code_snippet     TEXT,
  display_priority INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS experiences (
  experience_id   SERIAL PRIMARY KEY,
  company_name    VARCHAR(200) NOT NULL,
  company_website VARCHAR(500),
  role_title      VARCHAR(200) NOT NULL,
  employment_type VARCHAR(100),
  start_date      DATE,
  end_date        DATE,
  is_current      BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS experience_responsibilities (
  responsibility_id  SERIAL PRIMARY KEY,
  experience_id      INTEGER NOT NULL REFERENCES experiences(experience_id) ON DELETE CASCADE,
  headline           VARCHAR(255),
  detail_description TEXT,
  impact_metric      TEXT,
  technologies_used  TEXT,
  display_order      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS certifications (
  certification_id     SERIAL PRIMARY KEY,
  title                VARCHAR(255) NOT NULL,
  issuing_organization VARCHAR(255),
  credential_id        VARCHAR(150),
  credential_url       VARCHAR(500),
  issue_date           DATE,
  expiration_date      DATE,
  does_not_expire      BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS testimonials (
  testimonial_id SERIAL PRIMARY KEY,
  author_name    VARCHAR(150) NOT NULL,
  author_role    VARCHAR(150),
  company_name   VARCHAR(200),
  avatar_url     VARCHAR(500),
  quote          TEXT NOT NULL,
  rating         INTEGER CHECK (rating BETWEEN 1 AND 5),
  is_published   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS blog_posts (
  post_id           SERIAL PRIMARY KEY,
  user_id           INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
  title             VARCHAR(255) NOT NULL,
  slug              VARCHAR(255) NOT NULL UNIQUE,
  content           TEXT,
  read_time_minutes INTEGER,
  is_published      BOOLEAN NOT NULL DEFAULT FALSE,
  published_at      TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS contact_messages (
  message_id   SERIAL PRIMARY KEY,
  sender_name  VARCHAR(150) NOT NULL,
  sender_email VARCHAR(255) NOT NULL,
  subject      VARCHAR(255),
  message_body TEXT NOT NULL,
  ip_address   VARCHAR(64),
  is_read      BOOLEAN NOT NULL DEFAULT FALSE,
  received_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Supabase exposes the public schema through its REST API using the anon key.
-- Enabling RLS with no policies blocks that access; the Express server connects
-- as the postgres role, which bypasses RLS, so the app keeps working.
ALTER TABLE users                       ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills                      ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_details             ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_skills              ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience_responsibilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications              ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials                ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages            ENABLE ROW LEVEL SECURITY;
