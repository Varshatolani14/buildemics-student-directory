import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { StudentProfile, User } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "directory.json");

export type Database = { users: User[]; profiles: StudentProfile[] };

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

function readDb(): Database {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataDir, { recursive: true });
    const db = { users: [], profiles: demoProfiles() };
    fs.writeFileSync(dataFile, JSON.stringify(db, null, 2));
    return db;
  }
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeDb(db: Database) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(db, null, 2));
}

export function getDb() { return readDb(); }
export function saveDb(db: Database) { writeDb(db); }
export function findProfileByUser(userId: string) {
  return readDb().profiles.find((p) => p.userId === userId);
}
