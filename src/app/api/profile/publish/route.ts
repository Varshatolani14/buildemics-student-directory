import { NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";

export async function POST() {
  const db = await getDb();
  const user = await getSessionUser(db.users);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = db.profiles.find((p) => p.userId === user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  if (!profile.hasPublicConsent) return NextResponse.json({ error: "Consent is required before publishing.", code: "CONSENT_REQUIRED" }, { status: 400 });
  if (!profile.name.trim()) return NextResponse.json({ error: "Add your name before publishing." }, { status: 400 });
  const invalidLinks=[...profile.socialLinks,...profile.portfolioLinks,...profile.projects.map((project)=>({url:project.projectUrl||""}))].filter((link)=>link.url&&!/^https?:\/\//i.test(link.url));
  if(invalidLinks.length) return NextResponse.json({ error:"Fix invalid profile or project links before publishing.", code:"INVALID_LINK" }, {status:400});
  const titles=profile.projects.map((project)=>project.title.trim().toLowerCase()).filter(Boolean);
  if(new Set(titles).size!==titles.length) return NextResponse.json({error:"Duplicate project titles must be resolved before publishing.",code:"DUPLICATE_PROJECT"}, {status:400});
  profile.isPublished = true;
  profile.updatedAt = new Date().toISOString();
  await saveDb(db);
  return NextResponse.json({ profile });
}

export async function DELETE() {
  const db = await getDb();
  const user = await getSessionUser(db.users);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = db.profiles.find((p) => p.userId === user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  profile.isPublished = false;
  profile.updatedAt = new Date().toISOString();
  await saveDb(db);
  return NextResponse.json({ profile });
}
