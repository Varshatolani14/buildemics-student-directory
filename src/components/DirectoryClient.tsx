"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowUpRight, BadgeCheck, FlaskConical } from "lucide-react";
import type { StudentProfile } from "@/lib/types";

export default function DirectoryClient({ profiles }: { profiles: StudentProfile[] }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [skill, setSkill] = useState("All skills");
  const [grade, setGrade] = useState("All grades");
  const [project, setProject] = useState("All projects");
  const [researchInterest, setResearchInterest] = useState("All research interests");
  const subjects = ["All subjects", ...Array.from(new Set(profiles.flatMap((p) => p.subjects))).sort()];
  const skills = ["All skills", ...Array.from(new Set(profiles.flatMap((p) => p.skills))).sort()];
  const grades = ["All grades", ...Array.from(new Set(profiles.map((p) => p.grade).filter(Boolean))).sort()];
  const projects = ["All projects", ...Array.from(new Set(profiles.flatMap((p) => p.projects.filter((item) => item.public).map((item) => item.title)))).sort()];
  const researchInterests = ["All research interests", ...Array.from(new Set(profiles.flatMap((p) => p.researchInterests))).sort()];
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return profiles.filter((p) => {
      const publicProjects=p.projects.filter((project)=>project.public);
      const haystack = [p.name, p.headline, p.bio, ...p.subjects, ...p.skills, ...p.researchInterests, ...publicProjects.flatMap((item) => [item.title,item.description,...item.technologies])].join(" ").toLowerCase();
      return (!q || haystack.includes(q))
        && (subject === "All subjects" || p.subjects.includes(subject))
        && (skill === "All skills" || p.skills.includes(skill))
        && (grade === "All grades" || p.grade === grade)
        && (project === "All projects" || publicProjects.some((item) => item.title === project))
        && (researchInterest === "All research interests" || p.researchInterests.includes(researchInterest));
    }).sort((a, b) => Number(b.isBuildemicsResearcher) - Number(a.isBuildemicsResearcher));
  }, [profiles, query, subject, skill, grade, project, researchInterest]);
  return (
    <main>
      <section className="directory-hero">
        <div>
          <span className="eyebrow"><span /> Student research community</span>
          <h1>Discover the next<br/><em>generation of researchers.</em></h1>
          <p>Explore student research, projects and ideas from across the Buildemics community.</p>
        </div>
        <div className="hero-stat"><strong>{profiles.length}</strong><span>published students</span></div>
      </section>
      <section className="directory-toolbar">
        <label className="search-box">
          <Search size={19}/>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, skill or research..." aria-label="Search students"/>
          {query && <button onClick={() => setQuery("")} aria-label="Clear search">×</button>}
        </label>
      </section>
      <section className="directory-layout">
        <aside>
          <div className="filter-heading"><SlidersHorizontal size={17}/> Filters</div>
          <label>Subject
            <select value={subject} onChange={(e) => setSubject(e.target.value)}>{subjects.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label>Skill
            <select value={skill} onChange={(e) => setSkill(e.target.value)}>{skills.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label>Grade
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>{grades.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label>Project
            <select value={project} onChange={(e) => setProject(e.target.value)}>{projects.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label>Research interest
            <select value={researchInterest} onChange={(e) => setResearchInterest(e.target.value)}>{researchInterests.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <button className="clear-filters" type="button" onClick={() => { setSubject("All subjects"); setSkill("All skills"); setGrade("All grades"); setProject("All projects"); setResearchInterest("All research interests"); setQuery(""); }}>Clear filters</button>
        </aside>
        <div>
          <div className="results-heading"><div><strong>{filtered.length} students</strong><span> {filtered.length === 1 ? "found" : "found"}</span></div></div>
          {filtered.length === 0 ? (
            <div className="empty-state"><Search size={28}/><h2>No students found</h2><p>Try clearing a filter or using a broader search.</p></div>
          ) : (
            <div className="profile-grid">
              {filtered.map((p) => (
                <Link href={`/students/${p.slug}`} className="profile-card" key={p.id}>
                  <div className="card-top">
                    <div className="avatar">{p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}</div>
                    {p.isBuildemicsResearcher && <span className="researcher-badge"><BadgeCheck size={13}/> Buildemics Researcher</span>}
                  </div>
                  <h2>{p.name}</h2>
                  <p className="headline">{p.headline}</p>
                  {p.privacy.school && p.school && <p className="school">{p.school} · Grade {p.privacy.grade ? p.grade : ""}</p>}
                  <div className="research-line"><FlaskConical size={15}/><span>{p.researchInterests[0] || p.subjects[0] || "Research interests"}</span></div>
                  <div className="tags">{p.skills.slice(0, 3).map((s) => <span key={s}>{s}</span>)}</div>
                  {p.projects.find((project)=>project.public) && <div className="project-preview"><span>Featured project</span><strong>{p.projects.find((project)=>project.public)?.title}</strong></div>}
                  <div className="card-link">View profile <ArrowUpRight size={16}/></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
