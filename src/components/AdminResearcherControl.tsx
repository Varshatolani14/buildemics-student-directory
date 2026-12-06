"use client";
import { useState } from "react";

export default function AdminResearcherControl({configured}:{configured:boolean}){
  const [slug,setSlug]=useState("");
  const [secret,setSecret]=useState("");
  const [featured,setFeatured]=useState(true);
  const [message,setMessage]=useState("");
  async function submit(event:React.FormEvent){
    event.preventDefault();
    setMessage("");
    const response=await fetch("/api/admin/researcher",{method:"POST",headers:{"Content-Type":"application/json","x-admin-secret":secret},body:JSON.stringify({slug,featured})});
    const data=await response.json();
    setMessage(response.ok?"Researcher designation updated.":data.error||"Unable to update designation.");
  }
  if(!configured)return <section className="admin-control" role="status">
    <strong>Admin researcher designation</strong>
    <p>Admin controls are disabled because ADMIN_SECRET is not configured. Set it in the server environment and restart the app to enable the protected designation control.</p>
  </section>;
  return <form className="admin-control" onSubmit={submit}>
    <strong>Admin researcher designation</strong>
    <label>Profile slug<input value={slug} onChange={(event)=>setSlug(event.target.value)} placeholder="aarav-mehta" required/></label>
    <label>Admin secret<input type="password" value={secret} onChange={(event)=>setSecret(event.target.value)} required/></label>
    <label className="admin-featured"><input type="checkbox" checked={featured} onChange={(event)=>setFeatured(event.target.checked)}/> Featured researcher</label>
    <button type="submit">Update designation</button>
    {message&&<p role="status">{message}</p>}
  </form>;
}
