-- MyLaws Cloudflare D1 Database Schema
-- Matches queries in src/lib/userDb.ts and src/lib/cloudflare.ts

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT DEFAULT '',
  displayName TEXT DEFAULT '',
  photoURL TEXT DEFAULT '',
  provider TEXT DEFAULT 'password',
  dailyQueryCount INTEGER DEFAULT 0,
  lastQueryDate TEXT DEFAULT '',
  totalQueries INTEGER DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_queries (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  question TEXT NOT NULL,
  language TEXT NOT NULL,
  engineProvenance TEXT DEFAULT 'online_workflow',
  status TEXT DEFAULT 'ready',
  responseSnippet TEXT DEFAULT '',
  createdAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_queries_userId_createdAt
  ON user_queries(userId, createdAt DESC);

CREATE TABLE IF NOT EXISTS provisions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  categories TEXT,
  act_id TEXT NOT NULL,
  section_number TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  verbatim_quote_bn TEXT NOT NULL,
  plain_explanation_bn TEXT NOT NULL,
  plain_explanation_en TEXT NOT NULL,
  caution_bn TEXT DEFAULT '',
  caution_en TEXT DEFAULT '',
  bdlaws_url TEXT,
  content_hash TEXT,
  review_status TEXT DEFAULT 'auto_checked',
  legal_status TEXT DEFAULT 'active'
);
