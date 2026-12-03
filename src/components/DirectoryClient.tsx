"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowUpRight, BadgeCheck, FlaskConical } from "lucide-react";
import type { StudentProfile } from "@/lib/types";

export default function DirectoryClient({ profiles }: { profiles: StudentProfile[] }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [grade, setGrade] = useState("All grades");
  const subjects = ["All subjects", ...Array.from(new Set(profiles.flatMap((p) => p.subjects)))];
  const grades = ["All grades", ...Array.from(new Set(profiles.map((p) => p.grade).filter(Boolean)))];
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return profiles.filter((p) => {
      const haystack = [p.name, p.headline, p.bio, ...p.subjects, ...p.skills, ...p.researchInterests, ...p.projects.map((x) => x.title)].join(" ").toLowerCase();
      return (!q || haystack.includes(q)) && (subject === "All subjects" || p.subjects.includes(subject)) && (grade === "All grades" || p.grade === grade);
    }).sort((a, b) => Number(b.isBuildemicsResearcher) - Number(a.isBuildemicsResearcher));
  }, [profiles, query, subject, grade]);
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
          <label>Grade
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>{grades.map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <button className="clear-filters" onClick={() => { setSubject("All subjects"); setGrade("All grades"); setQuery(""); }}>Clear filters</button>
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
                  {p.projects[0] && <div className="project-preview"><span>Featured project</span><strong>{p.projects[0].title}</strong></div>}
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
