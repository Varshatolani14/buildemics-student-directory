import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, ArrowLeft, FlaskConical, MapPin, School, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import ShareButton from "@/components/ShareButton";
import { getSiteUrl } from "@/lib/site";
import { getDb } from "@/lib/store";
import { connection } from "next/server";
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const profile = (await getDb()).profiles.find((p) => p.slug === slug && p.isPublished && p.hasPublicConsent);
  if (!profile) return { title: "Profile unavailable" };
  const description = profile.bio || `${profile.name} — ${profile.headline}`;
  const site=getSiteUrl();
  const url = `${site}/students/${profile.slug}`;
  return { title: `${profile.name} | Student Profile`, description, alternates:{canonical:url}, openGraph:{title:profile.name,description,url,type:"profile",siteName:"Buildemics Student Directory",images:[`${site}/api/og/${profile.slug}`]} };
}

export default async function ProfilePage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const db=await getDb();
  const profile=db.profiles.find((p)=>p.slug===slug&&p.isPublished&&p.hasPublicConsent);
  if(!profile) notFound();
  const jsonLd={
    "@context":"https://schema.org","@type":"Person",name:profile.name,description:profile.bio||profile.headline,
    url:`${getSiteUrl()}/students/${profile.slug}`,
    ...(profile.privacy.school&&profile.school?{affiliation:{ "@type":"EducationalOrganization",name:profile.school }}:{}),
    ...(profile.skills.length?{knowsAbout:profile.skills}:{}),
    ...(profile.privacy.socialLinks&&profile.socialLinks.length?{sameAs:profile.socialLinks.map(x=>x.url)}:{}),
  };
  return <>
    <Header />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
    <main className="profile-page">
      <Link href="/" className="back-link"><ArrowLeft size={16}/> All students</Link>
      <section className="profile-hero">
        <div className="profile-avatar">{profile.name.split(" ").map(n=>n[0]).join("").slice(0,2)}</div>
        <div className="profile-identity">
          {profile.isBuildemicsResearcher&&<span className="researcher-badge"><BadgeCheck size={14}/> Buildemics Researcher</span>}
          {profile.isDemo&&<span className="demo-badge">Fictional demo profile</span>}
          <h1>{profile.name}</h1><p>{profile.headline}</p>
          <div className="profile-facts">{profile.privacy.school&&profile.school&&<span><School size={15}/>{profile.school}</span>} {profile.privacy.location&&profile.location&&<span><MapPin size={15}/>{profile.location}</span>}</div>
        </div>
        <ShareButton title={`${profile.name} | Buildemics Student Directory`} />
      </section>
      <div className="profile-content">
        <article>
          {profile.bio&&<section className="public-section"><span>ABOUT</span><h2>Curiosity, with direction.</h2><p>{profile.bio}</p></section>}
          {profile.researchInterests.length>0&&<section className="public-section"><span>RESEARCH INTERESTS</span><h2>Areas of exploration</h2><div className="public-tags">{profile.researchInterests.map(x=><b key={x}><FlaskConical size={14}/>{x}</b>)}</div></section>}
          {profile.projects.length>0&&<section className="public-section"><span>PROJECTS</span><h2>Selected work</h2><div className="public-projects">{profile.projects.filter(p=>p.public).map(p=><div key={p.id}><div className="project-date">{p.startDate||"Current project"}</div><h3>{p.title}</h3><p>{p.description}</p><div className="tags">{p.technologies.map(t=><span key={t}>{t}</span>)}</div>{p.projectUrl&&<a href={p.projectUrl} target="_blank" rel="noreferrer">View project <ExternalLink size={14}/></a>}</div>)}</div></section>}
          {profile.achievements.length>0&&<section className="public-section"><span>ACHIEVEMENTS</span><h2>Recognition</h2><ul>{profile.achievements.map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
        </article>
        <aside className="profile-aside">
          {profile.skills.length>0&&<section><span>SKILLS</span><div className="tags">{profile.skills.map(s=><b key={s}>{s}</b>)}</div></section>}
          {profile.privacy.socialLinks&&(profile.socialLinks.length||profile.portfolioLinks.length)&&<section><span>LINKS</span>{[...profile.socialLinks,...profile.portfolioLinks].map((x,i)=><a key={i} href={x.url} target="_blank" rel="noreferrer">{x.label}<ExternalLink size={13}/></a>)}</section>}
          {profile.privacy.grade&&profile.grade&&<section><span>ACADEMICS</span><p>Grade {profile.grade}</p></section>}
        </aside>
      </div>
    </main>
  </>;
}
