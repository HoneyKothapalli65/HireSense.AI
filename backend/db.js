
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(
  path.join(__dirname, "../database/hiresense.db")
);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS recruiters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recruiter_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    company TEXT,
    department TEXT,
    location TEXT,
    employment_type TEXT,
    experience TEXT,
    salary TEXT,
    description TEXT NOT NULL,
    required_skills TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (recruiter_id)
    REFERENCES recruiters(id)
    ON DELETE CASCADE
  );
`);

// Add company column to existing jobs table if missing
const jobColumns = db.prepare(
  "PRAGMA table_info(jobs)"
).all();

if (!jobColumns.some(column => column.name === "company")) {
  db.exec("ALTER TABLE jobs ADD COLUMN company TEXT");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recruiter_id INTEGER NOT NULL,
    job_id INTEGER,
    name TEXT,
    email TEXT,
    phone TEXT,
    skills TEXT,
    education TEXT,
    experience TEXT,
    resume_filename TEXT NOT NULL,
    resume_path TEXT NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id)
      REFERENCES recruiters(id)
      ON DELETE CASCADE,
    FOREIGN KEY (job_id)
      REFERENCES jobs(id)
      ON DELETE SET NULL
  );
`);

// Add candidate status column if it does not exist
const existingCandidateColumns = db.prepare(
  "PRAGMA table_info(candidates)"
).all();

if (!existingCandidateColumns.some(column => column.name === "status")) {
  db.exec(`
    ALTER TABLE candidates
    ADD COLUMN status TEXT DEFAULT 'Under Review'
  `);
}

// Add resume_text column if it does not already exist
const candidateColumns = db.prepare(
  "PRAGMA table_info(candidates)"
).all();

if (!candidateColumns.some(column => column.name === "resume_text")) {
  db.exec("ALTER TABLE candidates ADD COLUMN resume_text TEXT");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS candidate_analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    candidate_id INTEGER NOT NULL,
    recruiter_id INTEGER NOT NULL,
    job_id INTEGER NOT NULL,
    match_score INTEGER,
    matched_skills TEXT,
    missing_skills TEXT,
    experience_assessment TEXT,
    improvement_areas TEXT,
    recommendation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (candidate_id)
      REFERENCES candidates(id)
      ON DELETE CASCADE,

    FOREIGN KEY (recruiter_id)
      REFERENCES recruiters(id)
      ON DELETE CASCADE,

    FOREIGN KEY (job_id)
      REFERENCES jobs(id)
      ON DELETE CASCADE
  );
`);

console.log("HireSense AI database connected!");

module.exports = db;
