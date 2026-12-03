import "server-only";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type { StudentProfile, User } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "directory.json");
const databaseUrl = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL;
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl, max: 3 }) : null;

export type Database = { users: User[]; profiles: StudentProfile[]; version?: number };

function demoProfiles(): StudentProfile[] {
  const demo = [
    ["Aarav Mehta", "AI for accessible classrooms", "Artificial Intelligence", "AI and machine learning", "Computer Science"],
    ["Isha Rao", "Climate data and food systems", "Climate Science", "Climate change", "Environmental Science"],
    ["Kabir Shah", "Soft robotics for plant health", "Robotics", "Robotics", "Physics"],
    ["Meera Iyer", "Computational biology explorer", "Biology", "Computational biology", "Biology"],
    ["Rohan Kapoor", "Mathematical models for traffic", "Mathematics", "Applied mathematics", "Mathematics"],
    ["Zara Khan", "Low-cost health sensing", "Biotechnology", "Biomedical engineering", "Biology"],
    ["Neel Verma", "Secure IoT systems", "Computer Science", "Internet of Things", "Computer Science"],
    ["Ananya Bose", "Physics of renewable materials", "Physics", "Renewable energy", "Physics"],
    ["Dev Malhotra", "Language tools for classrooms", "Language Technology", "Natural language processing", "Computer Science"],
  ];
  return demo.map((d, i) => {
    const slug = d[0].toLowerCase().replaceAll(" ", "-");
    const featured = i < 3;
    return {
      id: `demo-profile-${i + 1}`, userId: `demo-user-${i + 1}`, slug, name: d[0],
      headline: d[1], bio: `Fictional student profile created to demonstrate a research-first public portfolio. Interests include ${d[3].toLowerCase()} and ${d[4].toLowerCase()}.`,
      school: ["International School Bengaluru", "Pune Modern School", "Delhi Public Academy"][i % 3],
      grade: ["11", "12", "10"][i % 3], location: ["Bengaluru", "Pune", "Delhi"][i % 3],
      subjects: [d[2]], skills: ["Python", d[2], "Research"], researchInterests: [d[3]],
      achievements: ["Fictional science fair finalist"], publications: [], experience: [],
      socialLinks: [], portfolioLinks: [],
      projects: [{ id: `demo-project-${i}`, title: d[1], description: `A fictional ${d[2].toLowerCase()} project demonstrating an end-to-end student portfolio.`, technologies: ["Python", d[2]], projectUrl: "https://example.com", public: true }],
      isPublished: true, hasPublicConsent: true, consentVersion: "1.0",
      consentedAt: "2026-12-01T09:00:00.000Z",
      isBuildemicsResearcher: featured, isDemo: true, isVerified: false,
      privacy: { school: true, grade: true, location: true, email: false, socialLinks: true },
      extractedFields: {}, createdAt: "2026-12-01T09:00:00.000Z", updatedAt: "2026-12-01T09:00:00.000Z",
    };
  });
}

function readLocalDb(): Database {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataDir, { recursive: true });
    const db = { users: [], profiles: demoProfiles() };
    fs.writeFileSync(dataFile, JSON.stringify(db, null, 2));
    return db;
  }
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeLocalDb(db: Database) {
  fs.mkdirSync(dataDir, { recursive: true });
  const persisted = { users: db.users, profiles: db.profiles };
  fs.writeFileSync(dataFile, JSON.stringify(persisted, null, 2));
}

let databaseReady: Promise<void> | undefined;

async function ensureDatabase() {
  if (!pool) return;
  if (!databaseReady) {
    databaseReady = (async () => {
      await pool.query(
        "CREATE TABLE IF NOT EXISTS buildemics_directory_state (id SMALLINT PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, payload JSONB NOT NULL)",
      );
      const seed = JSON.stringify({ users: [], profiles: demoProfiles() });
      await pool.query(
        "INSERT INTO buildemics_directory_state (id, version, payload) VALUES (1, 0, $1::jsonb) ON CONFLICT (id) DO NOTHING",
        [seed],
      );
    })();
  }
  await databaseReady;
}

export async function getDb(): Promise<Database> {
  if (!pool) {
    if (process.env.VERCEL) {
      throw new Error("DATABASE_URL must be configured for production persistence.");
    }
    return readLocalDb();
  }
  await ensureDatabase();
  const result = await pool.query(
    "SELECT version, payload FROM buildemics_directory_state WHERE id = 1",
  );
  if (!result.rows[0]) throw new Error("Directory database state was not initialized.");
  return { ...result.rows[0].payload, version: Number(result.rows[0].version) };
}

export async function saveDb(db: Database): Promise<void> {
  if (!pool) {
    if (process.env.VERCEL) {
      throw new Error("DATABASE_URL must be configured for production persistence.");
    }
    writeLocalDb(db);
    return;
  }
  await ensureDatabase();
  const payload = JSON.stringify({ users: db.users, profiles: db.profiles });
  const result = await pool.query(
    "UPDATE buildemics_directory_state SET payload = $1::jsonb, version = version + 1 WHERE id = 1 AND version = $2 RETURNING version",
    [payload, db.version ?? 0],
  );
  if (!result.rows[0]) {
    throw new Error("Directory data changed during this request. Please reload and try again.");
  }
  db.version = Number(result.rows[0].version);
}
