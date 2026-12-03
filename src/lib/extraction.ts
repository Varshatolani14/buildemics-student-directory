import type { StudentProfile } from "./types";

export function heuristicExtract(text: string, existing?: StudentProfile): {
  name:string; headline:string; school:string; grade:string; location:string; bio:string;
  subjects:string[]; skills:string[]; research:string[]; projects:StudentProfile["projects"];
  achievements:string[]; publications:string[]; experience:string[];
  socialLinks:{label:string;url:string}[]; portfolioLinks:{label:string;url:string}[]; email:string|undefined;
} {
  const clean = text.replace(/\s+/g, " ").trim();
  const email = clean.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const urls = [...clean.matchAll(/https?:\/\/[^\s)]+/gi)].map((m) => m[0].replace(/[.,]$/, ""));
  const skillWords = ["Python", "JavaScript", "TypeScript", "React", "Next.js", "Machine Learning", "Data Analysis", "SQL", "Java", "C++", "TensorFlow", "PyTorch"];
  const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const skills = skillWords.filter((skill) =>
    new RegExp(`(?:^|\\W)${escapeRegex(skill)}(?=$|\\W)`, "i").test(clean),
  );
  const nameMatch = clean.match(/\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/);
  const gradeMatch = clean.match(/\b(?:Grade|Class)\s*[-:]?\s*(\d{1,2})\b/i);
  const schoolMatch = clean.match(/\b(?:School|College|University)\s*[-:]?\s*([A-Za-z][A-Za-z0-9 .,&'-]{2,80})/i);
  const lower = clean.toLowerCase();
  const subjectWords = ["Artificial Intelligence","Climate Science","Robotics","Biology","Mathematics","Physics","Computer Science","Environmental Science","Biomedical Engineering","Natural Language Processing"];
  const subjects = subjectWords.filter((subject) => lower.includes(subject.toLowerCase()));
  const researchWords = ["climate change","machine learning","artificial intelligence","computational biology","robotics","renewable energy","data science","physics","mathematics"];
  const research = researchWords.filter((term) => lower.includes(term));
  const sectionMatch = (heading: string) => {
    const pattern = new RegExp(`${heading}\\s*[:\\n]([\\s\\S]{0,1200})`, "i");
    return clean.match(pattern)?.[1]?.split(/\b(?:Education|Experience|Projects|Research|Skills|Achievements|Publications|Awards|Links)\b/i)[0]?.trim() || "";
  };
  const projectText = sectionMatch("Projects");
  const achievementText = sectionMatch("Achievements|Awards");
  const publicationText = sectionMatch("Publications");
  const experienceText = sectionMatch("Experience");
  return {
    name: existing?.name || nameMatch?.[0] || "",
    headline: existing?.headline || "",
    school: existing?.school || schoolMatch?.[2]?.trim() || "",
    grade: existing?.grade || gradeMatch?.[1] || "",
    location: existing?.location || "",
    bio: clean.slice(0, 500),
    subjects: existing?.subjects.length ? existing.subjects : subjects,
    skills,
    research,
    projects: existing?.projects.length ? existing.projects : projectText ? [{
      id: "extracted-project-1",
      title: projectText.split(/[.|\n]/)[0].slice(0, 180) || "Project",
      description: projectText.slice(0, 1200),
      technologies: skills,
      public: true,
    }] : [],
    achievements: achievementText ? achievementText.split(/[.\n]/).map((x)=>x.trim()).filter(Boolean).slice(0,10) : [],
    publications: publicationText ? publicationText.split(/[.\n]/).map((x)=>x.trim()).filter(Boolean).slice(0,10) : [],
    experience: experienceText ? experienceText.split(/[.\n]/).map((x)=>x.trim()).filter(Boolean).slice(0,10) : [],
    socialLinks: urls.filter((u) => /linkedin|github|x\.com/i.test(u)).map((url) => ({ label: "Profile", url })),
    portfolioLinks: urls.filter((u) => !/linkedin|github|x\.com/i.test(u)).map((url) => ({ label: "Portfolio", url })),
    email,
  };
}
