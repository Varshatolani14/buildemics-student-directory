import { NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import { z } from "zod";

const projectSchema=z.object({
  id:z.string(),
  title:z.string().min(1).max(200),
  description:z.string().max(5000),
  technologies:z.array(z.string().max(100)).max(30),
  projectUrl:z.string().optional(),
  startDate:z.string().optional(),
  endDate:z.string().optional(),
  public:z.boolean(),
});

const updateSchema=z.object({
  name:z.string().max(120).optional(),
  headline:z.string().max(240).optional(),
  bio:z.string().max(5000).optional(),
  school:z.string().max(240).optional(),
  grade:z.string().max(40).optional(),
  location:z.string().max(240).optional(),
  subjects:z.array(z.string().max(100)).max(50).optional(),
  skills:z.array(z.string().max(100)).max(100).optional(),
  researchInterests:z.array(z.string().max(100)).max(50).optional(),
  achievements:z.array(z.string().max(500)).max(100).optional(),
  publications:z.array(z.string().max(500)).max(100).optional(),
  experience:z.array(z.string().max(500)).max(100).optional(),
  socialLinks:z.array(z.object({label:z.string().max(100),url:z.string().url()})).max(20).optional(),
  portfolioLinks:z.array(z.object({label:z.string().max(100),url:z.string().url()})).max(20).optional(),
  projects:z.array(projectSchema).max(50).optional(),
  hasPublicConsent:z.boolean().optional(),
  privacy:z.object({school:z.boolean(),grade:z.boolean(),location:z.boolean(),email:z.boolean(),socialLinks:z.boolean()}).optional(),
}).strict();

export async function GET() {
  const db = await getDb();
  const user = await getSessionUser(db.users);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const profile = db.profiles.find((p) => p.userId === user.id);
  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  const db = await getDb();
  const user = await getSessionUser(db.users);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const index = db.profiles.findIndex((p) => p.userId === user.id);
  if (index < 0) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  let body: z.infer<typeof updateSchema>;
  try {
    body = updateSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid profile data." }, { status: 400 });
  }
  const profile = db.profiles[index];
  const allowed = ["name","headline","bio","school","grade","location","subjects","skills","researchInterests","achievements","publications","experience","socialLinks","portfolioLinks","projects","hasPublicConsent","privacy"] as const;
  for (const key of allowed) {
    if (key in body) (profile as unknown as Record<string, unknown>)[key] = body[key];
  }
  if (body.hasPublicConsent === false) {
    profile.isPublished = false;
    profile.withdrawnAt = new Date().toISOString();
  } else if (body.hasPublicConsent === true) {
    profile.hasPublicConsent = true;
    profile.consentVersion = "1.0";
    profile.consentedAt = new Date().toISOString();
    profile.withdrawnAt = undefined;
  }
  profile.updatedAt = new Date().toISOString();
  db.profiles[index] = profile;
  await saveDb(db);
  return NextResponse.json({ profile });
}
