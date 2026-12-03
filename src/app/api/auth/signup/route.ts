import { NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/store";
import { hashPassword, signSession } from "@/lib/auth";
import type { StudentProfile } from "@/lib/types";

export async function POST(request: Request) {
  const { email, password } = await request.json();
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8) {
    return NextResponse.json({ error: "Enter a valid email and an 8-character password." }, { status: 400 });
  }
  const db = await getDb();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return NextResponse.json({ error: "An account already exists with this email." }, { status: 409 });
  }
  const id = crypto.randomUUID();
  const slug = `student-${id.slice(0, 8)}`;
  db.users.push({ id, email: email.toLowerCase(), passwordHash: hashPassword(password), createdAt: new Date().toISOString() });
  const now = new Date().toISOString();
  const profile: StudentProfile = {
    id: crypto.randomUUID(), userId: id, slug, name: "", headline: "", bio: "", school: "", grade: "", location: "",
    subjects: [], skills: [], researchInterests: [], achievements: [], publications: [], experience: [],
    socialLinks: [], portfolioLinks: [], projects: [], isPublished: false, hasPublicConsent: false,
    isBuildemicsResearcher: false, isDemo: false, isVerified: false,
    privacy: { school: false, grade: false, location: false, email: false, socialLinks: false },
    extractedFields: {}, createdAt: now, updatedAt: now,
  };
  db.profiles.push(profile);
  await saveDb(db);
  const response = NextResponse.json({ ok: true });
  response.cookies.set("buildemics_session", signSession(id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
  return response;
}
