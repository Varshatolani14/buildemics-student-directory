"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import type { StudentProfile } from "@/lib/types";
import { Upload, WandSparkles, Eye, Globe2, Check, Plus, ShieldCheck } from "lucide-react";

export default function Dashboard() {
  const router=useRouter();
  const [profile,setProfile]=useState<StudentProfile|null>(null);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [uploading,setUploading]=useState(false);
  const [projectTitle,setProjectTitle]=useState("");
  const [projectDescription,setProjectDescription]=useState("");
  const [projectTechnologies,setProjectTechnologies]=useState("");
  const [projectUrl,setProjectUrl]=useState("");
  const [projectStart,setProjectStart]=useState("");
  const [projectEnd,setProjectEnd]=useState("");
  const [editingProjectId,setEditingProjectId]=useState<string|null>(null);
  const [projectPublic,setProjectPublic]=useState(true);
  useEffect(()=>{fetch("/api/profile").then(r=>r.ok?r.json():null).then(d=>{if(d)setProfile(d.profile);else router.push("/login");});},[router]);
  async function save(fields:Partial<StudentProfile>) {
    setError("");setMessage("");
    const r=await fetch("/api/profile",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields)});
    const d=await r.json(); if(!r.ok){setError(d.error||"Unable to save.");return;}
    setProfile(d.profile);setMessage("Changes saved.");
  }
  async function upload(file:File|undefined) {
    if(!file)return;setUploading(true);setError("");setMessage("");
    const form=new FormData();form.append("resume",file);
    const r=await fetch("/api/resume/upload",{method:"POST",body:form});const d=await r.json();setUploading(false);
    if(!r.ok){setError(d.error||"Upload failed.");return;}
    setMessage("Resume uploaded privately.");
    setProfile(p=>p?{...p,resume:d.resume}:p);
  }
  async function generate() {
    setError("");setMessage("Generating structured profile...");
    const r=await fetch("/api/profile/generate",{method:"POST"});const d=await r.json();
    if(!r.ok){setError(d.error||"Generation failed.");setMessage("");return;}
    setProfile(d.profile);setMessage("Profile generated. Review every field before publishing.");
  }
  async function publish() {
    setError("");setMessage("");
    const r=await fetch("/api/profile/publish",{method:"POST"});const d=await r.json();
    if(!r.ok){setError(d.error||"Unable to publish.");return;}
    setProfile(d.profile);setMessage("Your profile is live in the public directory.");
  }
  async function unpublish() {
    const r=await fetch("/api/profile/publish",{method:"DELETE"});const d=await r.json();
    if(r.ok){setProfile(d.profile);setMessage("Profile unpublished.");}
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
    const projects=editingProjectId
      ? profile.projects.map((item)=>item.id===editingProjectId?project:item)
      : [...profile.projects,project];
    await save({projects});
    setProjectTitle("");setProjectDescription("");setProjectTechnologies("");setProjectUrl("");setProjectStart("");setProjectEnd("");
    setEditingProjectId(null);
    setProjectPublic(true);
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
          <section><Upload size={20}/><h3>Resume</h3><p>{profile.resume?profile.resume.originalFilename:"Upload a PDF to extract profile information."}</p><label className="secondary-button">{uploading?"Uploading…":"Choose PDF"}<input type="file" accept=".pdf,application/pdf" onChange={e=>upload(e.target.files?.[0])}/></label></section>
          <section><WandSparkles size={20}/><h3>AI profile generation</h3><p>Turn supported resume and project data into a structured draft.</p><button className="secondary-button" onClick={generate}>Generate profile</button></section>
          <section><Plus size={20}/><h3>Project</h3><p>Add or review your project information.</p><button className="secondary-button" onClick={()=>document.getElementById("profile")?.scrollIntoView({behavior:"smooth"})}>Open editor</button></section>
        </div>
        <section className="project-form-card">
          <div className="editor-heading"><div><span>MANUAL PROJECT</span><h2>Add project</h2></div></div>
          <form className="project-form" onSubmit={addProject}>
            <label className="field">Project title<input value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} required/></label>
            <label className="field">Project link<input type="url" value={projectUrl} onChange={e=>setProjectUrl(e.target.value)} placeholder="https://"/></label>
            <label className="field full">Description<textarea value={projectDescription} onChange={e=>setProjectDescription(e.target.value)} required/></label>
            <label className="field">Technologies<input value={projectTechnologies} onChange={e=>setProjectTechnologies(e.target.value)} placeholder="Python, React"/></label>
            <label className="field">Start date<input type="date" value={projectStart} onChange={e=>setProjectStart(e.target.value)}/></label>
            <label className="field">End date<input type="date" value={projectEnd} onChange={e=>setProjectEnd(e.target.value)}/></label>
            <label className="field project-public-toggle"><input type="checkbox" checked={projectPublic} onChange={e=>setProjectPublic(e.target.checked)}/> Show this project publicly</label>
            <button className="primary-button" type="submit">{editingProjectId?"Save project changes":"Add project"}</button>
          </form>
            {profile.projects.length>0&&<div className="project-manager">
              {profile.projects.map((project)=>(
                <div className="project-manager-row" key={project.id}>
                  <div><strong>{project.title}</strong><span>{project.technologies.join(", ")}</span></div>
                  <button type="button" onClick={()=>{setEditingProjectId(project.id);setProjectTitle(project.title);setProjectDescription(project.description);setProjectTechnologies(project.technologies.join(", "));setProjectUrl(project.projectUrl||"");setProjectStart(project.startDate||"");setProjectEnd(project.endDate||"");setProjectPublic(project.public);}}>Edit</button>
                  <button type="button" onClick={()=>save({projects:profile.projects.filter((item)=>item.id!==project.id)})}>Remove</button>
                </div>
              ))}
            </div>}
        </section>
        <section className="editor-card" id="profile">
          <div className="editor-heading"><div><span>PROFILE EDITOR</span><h2>Student information</h2></div><span className="ai-label">AI extracted · Review required</span></div>
          {Object.keys(profile.extractedFields).length>0&&<div className="source-trace">
            {Object.entries(profile.extractedFields).map(([field,source])=><button type="button" key={field} onClick={()=>document.querySelector(".editor-form")?.scrollIntoView({behavior:"smooth"})}>
              <strong>{field}</strong><span>{source.source}</span><em>{source.confidence} confidence · {source.reviewed?"confirmed":"review needed"}</em>
            </button>)}
          </div>}
          <div className="editor-form">
            <label className="field">Full name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} onBlur={()=>save({name:profile.name})}/></label>
            <label className="field">Professional headline<input value={profile.headline} onChange={e=>setProfile({...profile,headline:e.target.value})} onBlur={()=>save({headline:profile.headline})}/></label>
            <label className="field full">About<textarea value={profile.bio} onChange={e=>setProfile({...profile,bio:e.target.value})} onBlur={()=>save({bio:profile.bio})}/></label>
            <label className="field">School<input value={profile.school} onChange={e=>setProfile({...profile,school:e.target.value})} onBlur={()=>save({school:profile.school})}/></label>
            <label className="field">Grade<input value={profile.grade} onChange={e=>setProfile({...profile,grade:e.target.value})} onBlur={()=>save({grade:profile.grade})}/></label>
            <label className="field">Location<input value={profile.location} onChange={e=>setProfile({...profile,location:e.target.value})} onBlur={()=>save({location:profile.location})}/></label>
            <label className="field full">Skills (comma separated)<input value={profile.skills.join(", ")} onChange={e=>setProfile({...profile,skills:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} onBlur={()=>save({skills:profile.skills})}/></label>
            <label className="field full">Research interests (comma separated)<input value={profile.researchInterests.join(", ")} onChange={e=>setProfile({...profile,researchInterests:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} onBlur={()=>save({researchInterests:profile.researchInterests})}/></label>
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
