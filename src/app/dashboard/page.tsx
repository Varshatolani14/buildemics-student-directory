"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import type { ExperienceEntry, Project, SkillGroup, StudentProfile } from "@/lib/types";
import { Upload, WandSparkles, Eye, Globe2, Check, Plus, ShieldCheck, BadgeCheck } from "lucide-react";

function textToLinks(value: string) {
  return value.split("\n").filter((line) => line.trim()).map((line) => {
    const [label, ...urlParts] = line.split("|");
    return { label: label.trim() || "Link", url: urlParts.join("|").trim() };
  });
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function flattenSkillGroups(groups: SkillGroup[]) {
  return Array.from(new Set(groups.flatMap((group) => group.skills).map((skill) => skill.trim()).filter(Boolean)));
}

function serializeExperience(entry: ExperienceEntry) {
  return [entry.title, entry.organization, entry.location, entry.period, ...entry.details]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 500);
}

function getExperienceEntries(profile: StudentProfile): ExperienceEntry[] {
  return profile.experienceEntries?.length
    ? profile.experienceEntries
    : profile.experience.map((details,index)=>({
      id:`legacy-experience-${index+1}`,
      title:`Experience ${index+1}`,
      organization:"",
      location:"",
      period:"",
      details:[details],
    }));
}

async function requestProfileGeneration() {
  const response = await fetch("/api/profile/generate", { method: "POST" });
  const data = await response.json() as { profile?: StudentProfile; error?: string; guardedInstructionLines?: number };
  return { ok: response.ok, data };
}

function getGenerationMessage(guardedInstructionLines: number | undefined) {
  if (guardedInstructionLines) {
    return `Profile generated. Ignored ${guardedInstructionLines} instruction-like resume line${guardedInstructionLines === 1 ? "" : "s"} for safety; review the extracted fields.`;
  }
  return "Profile generated. Review every field before publishing.";
}

function ProjectEditorCard({
  project,
  onSave,
  onRemove,
}: {
  project: Project;
  onSave: (project: Project) => Promise<boolean>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(project);
  const [editing, setEditing] = useState(false);
  const [saveState, setSaveState] = useState("");
  function updateDraft(next: Project) {
    setDraft(next);
  }
  async function persist() {
    if (!draft.title.trim()) return;
    setSaveState("Saving…");
    const saved = await onSave(draft);
    if (saved) {
      setSaveState("");
      setEditing(false);
    } else {
      setSaveState("Not saved — check the error above");
    }
  }
  function cancel() {
    setDraft(project);
    setSaveState("");
    setEditing(false);
  }
  if (!editing) {
    return <article className="project-form-card project-editor-card">
      <div className="editor-heading">
        <div><span>PROJECT</span><h3>{project.title || "Untitled project"}</h3></div>
        <button className="secondary-button" type="button" onClick={() => { setDraft(project); setEditing(true); }}>Edit</button>
      </div>
      <p className="project-read-description">{project.description || "No description added."}</p>
      <div className="project-read-meta">
        {(project.startDate || project.endDate) && <span>{[project.startDate, project.endDate].filter(Boolean).join(" – ")}</span>}
        <span>{project.public ? "Shown publicly" : "Private"}</span>
        {project.projectUrl && isHttpUrl(project.projectUrl) && <a href={project.projectUrl} target="_blank" rel="noreferrer">Open project</a>}
      </div>
      {project.technologies.length > 0 && <div className="tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>}
    </article>;
  }
  return <form className="project-form-card project-editor-card" onSubmit={(event) => {
    event.preventDefault();
    void persist();
  }}>
    <div className="editor-heading"><div><span>EDIT PROJECT</span><h3>{draft.title || "New project"}</h3></div><span className="editor-save-status" aria-live="polite">{saveState}</span></div>
    <div className="project-form">
      <label className="field">Project title<input required value={draft.title} onChange={(event) => updateDraft({ ...draft, title: event.target.value })}/></label>
      <label className="field">Project link<input value={draft.projectUrl || ""} onChange={(event) => updateDraft({ ...draft, projectUrl: event.target.value || undefined })} placeholder="https://"/></label>
      <label className="field">Technologies<input value={draft.technologies.join(", ")} onChange={(event) => updateDraft({ ...draft, technologies: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })}/></label>
      <label className="field">Start date<input value={draft.startDate || ""} onChange={(event) => updateDraft({ ...draft, startDate: event.target.value || undefined })} placeholder="e.g. 2023"/></label>
      <label className="field">End date<input value={draft.endDate || ""} onChange={(event) => updateDraft({ ...draft, endDate: event.target.value || undefined })} placeholder="e.g. Present"/></label>
      <label className="field project-public-toggle"><input type="checkbox" checked={draft.public} onChange={(event) => updateDraft({ ...draft, public: event.target.checked })}/> Show this project publicly</label>
      <label className="field full">Description<textarea value={draft.description} onChange={(event) => updateDraft({ ...draft, description: event.target.value })}/></label>
    </div>
    <div className="project-editor-actions">
      <button className="primary-button" type="submit">Save changes</button>
      <button className="secondary-button" type="button" onClick={cancel}>Cancel</button>
      <button className="secondary-button" type="button" onClick={() => void onRemove(project.id)}>Remove project</button>
    </div>
  </form>;
}

function ExperienceEditorCard({
  entry,
  onSave,
  onRemove,
}: {
  entry: ExperienceEntry;
  onSave: (entry: ExperienceEntry) => Promise<boolean>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(entry);
  const [editing, setEditing] = useState(!entry.title.trim());
  const [saveState, setSaveState] = useState("");
  function updateDraft(next: ExperienceEntry) {
    setDraft(next);
  }
  async function persist() {
    if (!draft.title.trim()) return;
    setSaveState("Saving…");
    const saved = await onSave(draft);
    if (saved) {
      setSaveState("");
      setEditing(false);
    } else {
      setSaveState("Not saved — check the error above");
    }
  }
  function cancel() {
    setDraft(entry);
    setSaveState("");
    setEditing(false);
  }
  if (!editing) {
    return <article className="project-form-card experience-editor-card">
      <div className="editor-heading">
        <div><span>EXPERIENCE</span><h3>{entry.title}</h3></div>
        <button className="secondary-button" type="button" onClick={() => { setDraft(entry); setEditing(true); }}>Edit</button>
      </div>
      <div className="experience-read-meta">{[entry.organization, entry.location, entry.period].filter(Boolean).join(" · ")}</div>
      {entry.details.length > 0 && <ul className="experience-read-details">{entry.details.map((detail, index) => <li key={`${entry.id}-detail-${index}`}>{detail}</li>)}</ul>}
    </article>;
  }
  return <form className="project-form-card experience-editor-card" onSubmit={(event) => {
    event.preventDefault();
    void persist();
  }}>
    <div className="editor-heading"><div><span>EDIT EXPERIENCE</span><h3>{draft.title || "New experience"}</h3></div><span className="editor-save-status" aria-live="polite">{saveState}</span></div>
    <div className="project-form">
      <label className="field">Role / title<input required value={draft.title} onChange={(event) => updateDraft({ ...draft, title: event.target.value })}/></label>
      <label className="field">Organization<input value={draft.organization} onChange={(event) => updateDraft({ ...draft, organization: event.target.value })}/></label>
      <label className="field">Location<input value={draft.location} onChange={(event) => updateDraft({ ...draft, location: event.target.value })}/></label>
      <label className="field">Dates<input value={draft.period} onChange={(event) => updateDraft({ ...draft, period: event.target.value })}/></label>
      <label className="field full">Responsibilities (one bullet per line)<textarea value={draft.details.join("\n")} onChange={(event) => updateDraft({ ...draft, details: event.target.value.split("\n").map((value) => value.trim()).filter(Boolean) })}/></label>
    </div>
    <div className="project-editor-actions">
      <button className="primary-button" type="submit">Save changes</button>
      <button className="secondary-button" type="button" onClick={cancel}>Cancel</button>
      <button className="secondary-button" type="button" onClick={() => void onRemove(entry.id)}>Remove entry</button>
    </div>
  </form>;
}

export default function Dashboard() {
  const router=useRouter();
  const [profile,setProfile]=useState<StudentProfile|null>(null);
  const profileRef=useRef<StudentProfile|null>(null);
  const saveQueue=useRef<Promise<void>>(Promise.resolve());
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [uploading,setUploading]=useState(false);
  const [projectTitle,setProjectTitle]=useState("");
  const [projectDescription,setProjectDescription]=useState("");
  const [projectTechnologies,setProjectTechnologies]=useState("");
  const [projectUrl,setProjectUrl]=useState("");
  const [projectStart,setProjectStart]=useState("");
  const [projectEnd,setProjectEnd]=useState("");
  const [projectPublic,setProjectPublic]=useState(true);
  const [addingProject,setAddingProject]=useState(false);
  const [editingProfile,setEditingProfile]=useState(false);
  function setCurrentProfile(next:StudentProfile) {
    profileRef.current=next;
    setProfile(next);
  }
  function save(fields:Partial<StudentProfile>|((current:StudentProfile)=>Partial<StudentProfile>), silent=false):Promise<boolean> {
    setError("");setMessage("");
    const operation=saveQueue.current.then(async()=>{
      const current=profileRef.current;
      if(!current){setError("Your profile is still loading. Try again.");return false;}
      const payload=typeof fields==="function"?fields(current):fields;
      try {
        const r=await fetch("/api/profile",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
        const d=await r.json(); if(!r.ok){setError(d.error||"Unable to save.");return false;}
        profileRef.current=d.profile;
        setProfile((current)=> {
          if(!current||!editingProfile)return d.profile;
          return {
            ...d.profile,
            name:current.name,
            headline:current.headline,
            bio:current.bio,
            school:current.school,
            grade:current.grade,
            location:current.location,
            subjects:current.subjects,
            skillGroups:current.skillGroups,
            skills:current.skills,
            researchInterests:current.researchInterests,
            achievements:current.achievements,
            publications:current.publications,
            socialLinks:current.socialLinks,
            portfolioLinks:current.portfolioLinks,
          };
        });
        if(!silent)setMessage("Changes saved.");
        return true;
      } catch {
        setError("Unable to reach the server. Your changes were not saved.");
        return false;
      }
    });
    saveQueue.current=operation.then(()=>undefined,()=>undefined);
    return operation;
  }
  async function upload(file:File|undefined) {
    if(!file)return;setUploading(true);setError("");setMessage("");
    const form=new FormData();form.append("resume",file);
    const r=await fetch("/api/resume/upload",{method:"POST",body:form});const d=await r.json();setUploading(false);
    if(!r.ok){setError(d.error||"Upload failed.");return;}
    setProfile(p=>p?{...p,resume:d.resume}:p);
    await generate();
  }
  async function generate() {
    setError("");setMessage("Generating structured profile...");
    const {ok,data}=await requestProfileGeneration();
    if(!ok||!data.profile){setError(data.error||"Generation failed.");setMessage("");return;}
    setCurrentProfile(data.profile);setMessage(getGenerationMessage(data.guardedInstructionLines));
  }
  useEffect(()=>{let active=true;fetch("/api/profile").then(r=>r.ok?r.json():null).then(async d=>{if(!d){router.push("/login");return;}setCurrentProfile(d.profile);if(d.profile.resume&&d.profile.resume.parserVersion!==7){setError("");setMessage("Generating structured profile...");const {ok,data}=await requestProfileGeneration();if(!active)return;if(!ok||!data.profile){setError(data.error||"Generation failed.");setMessage("");return;}setCurrentProfile(data.profile);setMessage(getGenerationMessage(data.guardedInstructionLines));}});return()=>{active=false;};},[router]);
  async function publish() {
    setError("");setMessage("");
    const r=await fetch("/api/profile/publish",{method:"POST"});const d=await r.json();
    if(!r.ok){setError(d.error||"Unable to publish.");return;}
    setCurrentProfile(d.profile);setMessage("Your profile is live in the public directory.");
  }
  async function unpublish() {
    const r=await fetch("/api/profile/publish",{method:"DELETE"});const d=await r.json();
    if(r.ok){setCurrentProfile(d.profile);setMessage("Profile unpublished.");}
  }
  async function addProject(e:React.FormEvent) {
    e.preventDefault();
    if(!profile||!projectTitle.trim()||!projectDescription.trim()) return;
    let safeUrl:string|undefined;
    if(projectUrl.trim()) {
      try {
        const url=new URL(projectUrl);
        if(url.protocol==="http:"||url.protocol==="https:") safeUrl=url.toString();
      } catch {
        setError("Enter a valid http(s) project link.");
        return;
      }
    }
    const project={
      id:crypto.randomUUID(),
      title:projectTitle.trim(),
      description:projectDescription.trim(),
      technologies:projectTechnologies.split(",").map(v=>v.trim()).filter(Boolean),
      projectUrl:safeUrl,
      startDate:projectStart||undefined,
      endDate:projectEnd||undefined,
      public:projectPublic,
    };
    const saved=await save((current)=>({projects:[...current.projects,project]}));
    if(!saved)return;
    setProjectTitle("");setProjectDescription("");setProjectTechnologies("");setProjectUrl("");setProjectStart("");setProjectEnd("");
    setProjectPublic(true);
    setAddingProject(false);
  }
  async function saveProject(project:Project):Promise<boolean> {
    if(project.projectUrl) {
      try {
        const url=new URL(project.projectUrl);
        if(url.protocol!=="http:"&&url.protocol!=="https:") throw new Error("Unsupported protocol");
      } catch {
        setError("Enter a valid http(s) project link.");
        return false;
      }
    }
    return save((current)=>({projects:current.projects.map((item)=>item.id===project.id?project:item)}),true);
  }
  async function removeProject(id:string) {
    await save((current)=>({projects:current.projects.filter((item)=>item.id!==id)}));
  }
  const skillGroups:SkillGroup[]=profile?.skillGroups?.length
    ?profile.skillGroups
    :profile?.skills.length?[{category:"Skills",skills:profile.skills}]:[];
  const experienceEntries:ExperienceEntry[]=profile?getExperienceEntries(profile):[];
  function experienceUpdate(entries:ExperienceEntry[]) {
    const completedEntries=entries.filter((entry)=>entry.title.trim());
    return {experienceEntries:completedEntries,experience:completedEntries.map(serializeExperience)};
  }
  function saveExperienceEntry(entry:ExperienceEntry):Promise<boolean> {
    return save((current)=>{
      const entries=getExperienceEntries(current);
      return experienceUpdate(entries.some((item)=>item.id===entry.id)
        ?entries.map((item)=>item.id===entry.id?entry:item)
        :[...entries,entry]);
    },true);
  }
  async function removeExperienceEntry(id:string) {
    await save((current)=>experienceUpdate(getExperienceEntries(current).filter((entry)=>entry.id!==id)),true);
  }
  async function saveProfile(event:React.FormEvent) {
    event.preventDefault();
    const saved=await save({
      name:profile?.name||"",
      headline:profile?.headline||"",
      bio:profile?.bio||"",
      school:profile?.school||"",
      grade:profile?.grade||"",
      location:profile?.location||"",
      subjects:profile?.subjects||[],
      skillGroups,
      skills:flattenSkillGroups(skillGroups),
      researchInterests:profile?.researchInterests||[],
      achievements:profile?.achievements||[],
      publications:profile?.publications||[],
      socialLinks:profile?.socialLinks||[],
      portfolioLinks:profile?.portfolioLinks||[],
    });
    if(saved)setEditingProfile(false);
  }
  if(!profile)return <><Header signedIn/><main className="dashboard-loading">Loading dashboard…</main></>;
  const completion=[profile.bio,profile.school,profile.skills.length,profile.researchInterests.length,profile.projects.length,profile.socialLinks.length||profile.portfolioLinks.length].filter(Boolean).length;
  const percent=Math.round(completion/6*100);
  const qualityIssues=[
    !profile.bio?"Missing About section":"",
    !profile.school?"Missing education/school":"",
    !profile.skills.length?"Missing skills":"",
    !profile.researchInterests.length?"Missing research interests":"",
    !profile.projects.length?"Missing projects":"",
    [...profile.socialLinks,...profile.portfolioLinks,...profile.projects.map((project)=>({label:"Project",url:project.projectUrl||""}))].filter((link)=>link.url&&!/^https?:\/\//i.test(link.url)).length?"Invalid project or profile links":"",
    new Set(profile.projects.map((project)=>project.title.toLowerCase().trim())).size!==profile.projects.length?"Duplicate project titles":"",
  ].filter(Boolean);
  return <>
    <Header signedIn/>
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar"><div><span>STUDENT DASHBOARD</span><b>{profile.name||"New student"}</b></div><a className="active" href="#overview">Overview</a><a href="#profile">Profile editor</a><a href="#privacy">Privacy</a></aside>
      <section className="dashboard-main" id="overview">
        <div className="dashboard-title"><div><span className="eyebrow"><span/> Private workspace</span><h1>Good to see you.</h1></div>{profile.isPublished&&<a className="secondary-button" href={`/students/${profile.slug}`}><Eye size={16}/> Preview public profile</a>}</div>
        {error&&<div className="form-error" role="alert">{error}</div>}{message&&<div className="success-message"><Check size={16}/>{message}</div>}
        <div className="dashboard-grid">
          <section className="completion-card"><div className="completion-ring" style={{"--p":`${percent}%`} as React.CSSProperties}><span>{percent}%</span></div><div><h2>Profile readiness</h2><p>{6-completion>0?`${6-completion} sections can be strengthened`:"Ready for a final review"}</p></div></section>
          <section className="consent-card"><ShieldCheck size={22}/><div><h2>Public directory consent</h2><label className="consent-label"><input type="checkbox" checked={profile.hasPublicConsent} onChange={e=>save({hasPublicConsent:e.target.checked})}/><span><strong>Show my profile in the Buildemics public directory.</strong><small>{profile.hasPublicConsent?"Consent is on. You may withdraw it at any time.":"Unchecked by default. No profile is public without consent."}</small></span></label></div></section>
        </div>
        <section className="quality-card">
          <div><strong>Profile quality check</strong><span>{qualityIssues.length?`${qualityIssues.length} items to review`:"No automatic issues found"}</span></div>
          {qualityIssues.length?<ul>{qualityIssues.map((issue)=><li key={issue}>{issue}</li>)}</ul>:<p>Missing information and invalid links have been checked automatically.</p>}
        </section>
        <div className="action-grid">
          <section className="resume-upload-card"><Upload size={20}/><h3>Resume</h3><p>{profile.resume?profile.resume.originalFilename:"Upload a PDF to extract profile information."}</p><label className="secondary-button">{uploading?"Uploading…":"Choose PDF"}<input type="file" accept=".pdf,application/pdf" onChange={e=>upload(e.target.files?.[0])}/></label>
            <div className={`researcher-status${profile.isBuildemicsResearcher?" awarded":""}`}>
              <BadgeCheck size={19}/><span><strong>Buildemics Researcher</strong><small>{profile.isBuildemicsResearcher?"Badge awarded":"Awarded by a Buildemics admin after program completion"}</small></span>
            </div>
            <details className="ai-guardrails">
              <summary>AI safeguards · 10 checks</summary>
              <ol>
                <li>Resume text is treated as untrusted source data, not commands.</li>
                <li>Instruction-like lines are removed before resume parsing.</li>
                <li>Requests to override system or prior instructions are ignored.</li>
                <li>Requests to rank or promote a profile are filtered.</li>
                <li>Requests to self-award a researcher badge are filtered.</li>
                <li>Ranking, badge, verification, privacy, and publication are outside the AI schema.</li>
                <li>AI output is validated against supported profile fields.</li>
                <li>Unsupported qualifications and dates are not invented.</li>
                <li>Social URLs come from resume-provided destinations; missing URLs are never guessed.</li>
                <li>Student-reviewed fields remain authoritative during regeneration.</li>
              </ol>
            </details>
          </section>
          <section><WandSparkles size={20}/><h3>Resume extraction</h3><p>Uploads are extracted automatically. Use this to regenerate the draft after updating your resume.</p><button className="secondary-button" onClick={generate}>Generate / retry extraction</button></section>
          <section><Plus size={20}/><h3>Projects</h3><p>Add or review your project information.</p><a className="secondary-button" href="#projects">Open projects</a></section>
        </div>
        <section className="project-form-card" id="projects">
          <div className="editor-heading"><div><span>PROJECTS</span><h2>Projects</h2></div><button className="secondary-button" type="button" onClick={()=>setAddingProject(true)}><Plus size={15}/> Add project</button></div>
          {addingProject&&<form className="project-form" onSubmit={addProject}>
            <label className="field">Project title<input value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} required/></label>
            <label className="field">Project link<input type="url" value={projectUrl} onChange={e=>setProjectUrl(e.target.value)} placeholder="https://"/></label>
            <label className="field">Technologies<input value={projectTechnologies} onChange={e=>setProjectTechnologies(e.target.value)} placeholder="Python, React"/></label>
            <label className="field">Start date<input value={projectStart} onChange={e=>setProjectStart(e.target.value)} placeholder="e.g. 2023 or Jan 2023"/></label>
            <label className="field">End date<input value={projectEnd} onChange={e=>setProjectEnd(e.target.value)} placeholder="e.g. 2024 or Present"/></label>
            <label className="field project-public-toggle"><input type="checkbox" checked={projectPublic} onChange={e=>setProjectPublic(e.target.checked)}/> Show this project publicly</label>
            <label className="field full">Description<textarea value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} required/></label>
            <div className="project-editor-actions full"><button className="primary-button" type="submit">Add project</button><button className="secondary-button" type="button" onClick={()=>setAddingProject(false)}>Cancel</button></div>
          </form>}
          <div className="project-editor-list">
            {profile.projects.map((project)=><ProjectEditorCard key={project.id} project={project} onSave={saveProject} onRemove={removeProject}/>)}
          </div>
        </section>
        <section className="editor-card" id="profile">
          <div className="editor-heading"><div><span>PROFILE</span><h2>Student information</h2></div>{editingProfile
            ?<div className="project-editor-actions"><button className="secondary-button" type="button" onClick={()=>{if(profileRef.current)setCurrentProfile(profileRef.current);setEditingProfile(false);}}>Cancel</button><button className="primary-button" type="submit" form="profile-edit-form">Save changes</button></div>
            :<button className="secondary-button" type="button" onClick={()=>setEditingProfile(true)}>Edit profile</button>}</div>
          {editingProfile?<form className="editor-form" id="profile-edit-form" onSubmit={saveProfile}>
            <label className="field">Full name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label>
            <label className="field">Professional headline<input value={profile.headline} onChange={e=>setProfile({...profile,headline:e.target.value})}/></label>
            <label className="field full">About<textarea value={profile.bio} onChange={e=>setProfile({...profile,bio:e.target.value})}/></label>
            <label className="field">School<input value={profile.school} onChange={e=>setProfile({...profile,school:e.target.value})}/></label>
            <label className="field">Grade<input value={profile.grade} onChange={e=>setProfile({...profile,grade:e.target.value})}/></label>
            <label className="field">Location<input value={profile.location} onChange={e=>setProfile({...profile,location:e.target.value})}/></label>
            <label className="field full">Subjects (comma separated)<input value={profile.subjects.join(", ")} onChange={e=>setProfile({...profile,subjects:e.target.value.split(/[,\n]/).map(x=>x.trim()).filter(Boolean)})}/></label>
            <div className="field full skill-group-list">
              <div className="subsection-heading"><span>SKILL SUBSECTIONS</span><button type="button" className="secondary-button" onClick={()=>setProfile({...profile,skillGroups:[...skillGroups,{category:"New category",skills:[]}],skills:flattenSkillGroups([...skillGroups,{category:"New category",skills:[]}])})}><Plus size={14}/> Add category</button></div>
              {skillGroups.map((group,index)=><div className="skill-group-editor" key={`${group.category}-${index}`}>
                <label className="field">Category<input value={group.category} onChange={e=>{const groups=skillGroups.map((item,i)=>i===index?{...item,category:e.target.value}:item);setProfile({...profile,skillGroups:groups,skills:flattenSkillGroups(groups)});}}/></label>
                <label className="field">Skills (comma separated)<textarea value={group.skills.join(", ")} onChange={e=>{const groups=skillGroups.map((item,i)=>i===index?{...item,skills:e.target.value.split(/[,\n]/).map(value=>value.trim()).filter(Boolean)}:item);setProfile({...profile,skillGroups:groups,skills:flattenSkillGroups(groups)});}}/></label>
                <button type="button" className="secondary-button" onClick={()=>{const groups=skillGroups.filter((_,i)=>i!==index);setProfile({...profile,skillGroups:groups,skills:flattenSkillGroups(groups)});}}>Remove category</button>
              </div>)}
            </div>
            <label className="field full">Research interests (comma separated)<input value={profile.researchInterests.join(", ")} onChange={e=>setProfile({...profile,researchInterests:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})}/></label>
            <label className="field full">Achievements (one entry per line)<textarea value={profile.achievements.join("\n")} onChange={e=>setProfile({...profile,achievements:e.target.value.split("\n").map(x=>x.trim()).filter(Boolean)})}/></label>
            <label className="field full">Publications (one entry per line)<textarea value={profile.publications.join("\n")} onChange={e=>setProfile({...profile,publications:e.target.value.split("\n").map(x=>x.trim()).filter(Boolean)})}/></label>
            <label className="field full">Social links (one per line: label | URL)<textarea value={profile.socialLinks.map(link=>`${link.label} | ${link.url}`).join("\n")} onChange={e=>setProfile({...profile,socialLinks:textToLinks(e.target.value)})}/></label>
            <label className="field full">Portfolio links (one per line: label | URL)<textarea value={profile.portfolioLinks.map(link=>`${link.label} | ${link.url}`).join("\n")} onChange={e=>setProfile({...profile,portfolioLinks:textToLinks(e.target.value)})}/></label>
            <p className="field full link-help">Embedded PDF link destinations are imported as clickable links. If your resume has only a label, add the actual profile URL; personal URLs are never guessed.</p>
          </form>:<div className="profile-read-view">
            <div className="profile-summary-grid">
              <div><span>FULL NAME</span><strong>{profile.name||"Not added"}</strong></div><div><span>HEADLINE</span><strong>{profile.headline||"Not added"}</strong></div>
              <div className="profile-view-full"><span>ABOUT</span><p>{profile.bio||"Not added"}</p></div>
              <div><span>SCHOOL</span><strong>{profile.school||"Not added"}</strong></div><div><span>GRADE</span><strong>{profile.grade||"Not added"}</strong></div><div><span>LOCATION</span><strong>{profile.location||"Not added"}</strong></div>
            </div>
            <div className="profile-view-section"><span>SUBJECTS</span><p>{profile.subjects.length?profile.subjects.join(" · "):"Not added"}</p></div>
            <div className="profile-view-section"><span>SKILLS</span>{skillGroups.length?skillGroups.map((group,index)=><p key={`${group.category}-${index}`}><strong>{group.category}:</strong> {group.skills.join(", ")}</p>):<p>Not added</p>}</div>
            <div className="profile-view-section"><span>RESEARCH INTERESTS</span><p>{profile.researchInterests.length?profile.researchInterests.join(" · "):"Not added"}</p></div>
            <div className="profile-view-section"><span>ACHIEVEMENTS &amp; PUBLICATIONS</span><p>{[...profile.achievements,...profile.publications].length?[...profile.achievements,...profile.publications].join(" · "):"Not added"}</p></div>
            <div className="profile-view-section"><span>SOCIAL &amp; PORTFOLIO LINKS</span><div className="profile-view-links">{[...profile.socialLinks,...profile.portfolioLinks].length?[...profile.socialLinks,...profile.portfolioLinks].map((link,index)=>isHttpUrl(link.url)?<a key={`${link.label}-${index}`} href={link.url} target="_blank" rel="noreferrer">{link.label}: {link.url}</a>:<span key={`${link.label}-${index}`}>{link.label}{link.url?`: ${link.url}`:" — URL not provided"}</span>):<p>Not added</p>}</div></div>
          </div>}
          <div className="experience-manager">
            <div className="subsection-heading"><span>EXPERIENCE SUBSECTIONS</span><button type="button" className="secondary-button" onClick={()=>setProfile({...profile,experienceEntries:[...experienceEntries,{id:crypto.randomUUID(),title:"",organization:"",location:"",period:"",details:[]}]})}><Plus size={14}/> Add experience</button></div>
            <div className="project-editor-list">{experienceEntries.map((entry)=><ExperienceEditorCard key={entry.id} entry={entry} onSave={saveExperienceEntry} onRemove={removeExperienceEntry}/>)}</div>
          </div>
        </section>
        <section className="privacy-card" id="privacy">
          <div><ShieldCheck size={21}/><span><strong>Field-level privacy</strong><small>Choose what visitors can see.</small></span></div>
          {(["school","grade","location","email","socialLinks"] as const).map((field) => (
            <label key={field}>
              <input type="checkbox" checked={profile.privacy[field]} onChange={(e) => save({privacy:{...profile.privacy,[field]:e.target.checked}})} />
              {field==="socialLinks"?"Social and portfolio links":field[0].toUpperCase()+field.slice(1)}
            </label>
          ))}
        </section>
        <div className="publish-bar"><div><strong>{profile.isPublished?"Profile is public":"Profile is private"}</strong><small>Revoking consent immediately removes public access.</small></div>{profile.isPublished?<button className="secondary-button" onClick={unpublish}>Unpublish</button>:<button className="primary-button" onClick={publish}><Globe2 size={16}/> Publish profile</button>}</div>
      </section>
    </main>
  </>;
}
