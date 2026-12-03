"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";

export default function LoginPage() {
  const [mode,setMode]=useState<"login"|"signup">("login");
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState("");
  const router=useRouter();
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const response=await fetch(`/api/auth/${mode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
    const data=await response.json();
    if(!response.ok){setError(data.error||"Unable to continue.");return;}
    router.push("/dashboard"); router.refresh();
  }
  return (
    <>
      <Header/>
      <main className="auth-page">
        <section className="auth-aside"><span className="brand-mark">B</span><div><h1>Build what you are curious about.</h1><p>Showcase your research, projects and skills in the Buildemics student community.</p></div></section>
        <section className="auth-panel"><form className="auth-card" onSubmit={onSubmit}>
          <h2>{mode==="login"?"Welcome back":"Create your profile"}</h2>
          <p>{mode==="login"?"Sign in to your student dashboard.":"Use your email to open a private student account."}</p>
          {error&&<div className="form-error" role="alert">{error}</div>}
          <label className="field">Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label>
          <label className="field">Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} autoComplete={mode==="login"?"current-password":"new-password"}/></label>
          <button className="primary-button" type="submit">{mode==="login"?"Log in":"Create account"}</button>
          <div className="auth-switch">{mode==="login"?"New to Buildemics?":"Already have an account?"} <button type="button" onClick={()=>{setMode(mode==="login"?"signup":"login");setError("");}}>{mode==="login"?"Create account":"Log in"}</button></div>
        </form></section>
      </main>
    </>
  );
}
