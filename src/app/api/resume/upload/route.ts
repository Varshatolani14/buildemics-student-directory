import { NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import fs from "node:fs";
import path from "node:path";

export async function POST(request: Request) {
  const db = getDb();
  const user = await getSessionUser(db.users);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = db.profiles.find((p) => p.userId === user.id);
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  const form = await request.formData();
  const file = form.get("resume");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF resume." }, { status: 400 });
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Only PDF resumes are accepted." }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Resume must be 5 MB or smaller." }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ error: "The uploaded PDF is empty." }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!bytes.subarray(0, 4).equals(Buffer.from("%PDF"))) {
    return NextResponse.json({ error: "This file is not a readable PDF." }, { status: 400 });
  }
  const storageDir = path.join(process.cwd(), "data", "resumes");
  fs.mkdirSync(storageDir, { recursive: true });
  const storageKey = `${user.id}-${crypto.randomUUID()}.pdf`;
  fs.writeFileSync(path.join(storageDir, storageKey), bytes);
  profile.resume = { originalFilename: file.name, storageKey, status: "uploaded", uploadedAt: new Date().toISOString() };
  profile.updatedAt = new Date().toISOString();
  saveDb(db);
  return NextResponse.json({ ok: true, resume: profile.resume });
}
