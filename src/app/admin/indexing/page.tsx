import { getDb } from "@/lib/store";
import Header from "@/components/Header";
import AdminResearcherControl from "@/components/AdminResearcherControl";
import { connection } from "next/server";
export const instant = false;

export default async function IndexingPage(){
 await connection();
 const db=await getDb();
 const publicProfiles=db.profiles.filter(p=>p.isPublished&&p.hasPublicConsent);
 const excluded=db.profiles.filter(p=>!p.isPublished||!p.hasPublicConsent);
 const missing=publicProfiles.filter(p=>!p.bio.trim()).length;
 return (
  <>
   <Header/>
   <main className="diagnostics">
    <span className="eyebrow"><span/> Developer diagnostics</span>
    <h1>Indexing overview</h1>
    <div className="diagnostic-grid">
     <section><strong>{publicProfiles.length}</strong><p>Public profile count</p></section>
     <section><strong>{excluded.length}</strong><p>Profiles excluded by privacy</p></section>
     <section><strong>{missing}</strong><p>Missing description warnings</p></section>
    </div>
    <div className="diagnostic-list">
     <a href="/sitemap.xml"><b>Sitemap</b><span>Publicly accessible XML sitemap</span><em>Available</em></a>
     <a href="/llms.txt"><b>LLMS.txt</b><span>LLM-readable directory overview</span><em>Available</em></a>
     <div><b>Person JSON-LD</b><span>Server-rendered supported fields</span><em>Valid when profile fields exist</em></div>
     <div><b>Public metadata</b><span>Unique title, description and canonical URL</span><em>Configured</em></div>
    </div>
    <AdminResearcherControl configured={Boolean(process.env.ADMIN_SECRET?.trim())}/>
   </main>
  </>
 );
}
