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

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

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
  const skillGroups=profile.skillGroups?.length
    ?profile.skillGroups
    :profile.skills.length?[{category:"Skills",skills:profile.skills}]:[];
  const experienceEntries=profile.experienceEntries?.length
    ?profile.experienceEntries
    :profile.experience.map((details,index)=>({
      id:`legacy-experience-${index+1}`,
      title:`Experience ${index+1}`,
      organization:"",
      location:"",
      period:"",
      details:[details],
    }));
  const publicLinks=[...profile.socialLinks,...profile.portfolioLinks].filter((link)=>isHttpUrl(link.url));
  const site=getSiteUrl();
  const jsonLd={
    "@context":"https://schema.org","@type":"Person",name:profile.name,description:profile.bio||profile.headline,
    url:`${site}/students/${profile.slug}`,
    image:`${site}/api/og/${profile.slug}`,
    ...(profile.privacy.school&&profile.school?{affiliation:{ "@type":"EducationalOrganization",name:profile.school }}:{}),
    ...(profile.skills.length?{knowsAbout:profile.skills}:{}),
    ...(profile.privacy.socialLinks&&publicLinks.length
      ?{sameAs:publicLinks.map((link)=>link.url)}
      :{}),
  };
  return <>
    <Header />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,"\\u003c")}}/>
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
          {profile.subjects.length>0&&<section className="public-section"><span>SUBJECTS</span><h2>Areas of study</h2><div className="public-tags">{profile.subjects.map(x=><b key={x}>{x}</b>)}</div></section>}
          {profile.researchInterests.length>0&&<section className="public-section"><span>RESEARCH INTERESTS</span><h2>Areas of exploration</h2><div className="public-tags">{profile.researchInterests.map(x=><b key={x}><FlaskConical size={14}/>{x}</b>)}</div></section>}
          {profile.projects.some(p=>p.public)&&<section className="public-section"><span>PROJECTS</span><h2>Selected work</h2><div className="public-projects">{profile.projects.filter(p=>p.public).map(p=><div key={p.id}><div className="project-date">{p.startDate?[p.startDate,p.endDate].filter(Boolean).join(" – "):"Current project"}</div><h3>{p.title}</h3><p>{p.description}</p><div className="tags">{p.technologies.map(t=><span key={t}>{t}</span>)}</div>{p.projectUrl&&<a href={p.projectUrl} target="_blank" rel="noreferrer">View project <ExternalLink size={14}/></a>}</div>)}</div></section>}
          {profile.achievements.length>0&&<section className="public-section"><span>ACHIEVEMENTS</span><h2>Recognition</h2><ul>{profile.achievements.map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
          {profile.publications.length>0&&<section className="public-section"><span>PUBLICATIONS</span><h2>Published work</h2><ul>{profile.publications.map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
          {experienceEntries.length>0&&<section className="public-section"><span>EXPERIENCE</span><h2>Experience</h2><div className="public-experience">{experienceEntries.map((entry)=><div className="public-experience-entry" key={entry.id}>
            <div className="public-experience-meta">{entry.period&&<span>{entry.period}</span>}{entry.location&&<span>{entry.location}</span>}</div>
            <h3>{entry.title}</h3>{entry.organization&&<p className="public-experience-organization">{entry.organization}</p>}
            {entry.details.length>0&&<ul>{entry.details.map((detail,index)=><li key={`${entry.id}-detail-${index}`}>{detail}</li>)}</ul>}
          </div>)}</div></section>}
        </article>
        <aside className="profile-aside">
          {skillGroups.length>0&&<section><span>SKILLS</span>{skillGroups.map((group,index)=><div className="public-skill-group" key={`${group.category}-${index}`}><h3>{group.category}</h3><div className="tags">{group.skills.map(s=><b key={s}>{s}</b>)}</div></div>)}</section>}
          {profile.privacy.socialLinks&&publicLinks.length>0&&<section><span>LINKS</span>{publicLinks.map((x,i)=><a key={`${x.label}-${i}`} href={x.url} target="_blank" rel="noreferrer">{x.label}<ExternalLink size={13}/></a>)}</section>}
          {profile.privacy.grade&&profile.grade&&<section><span>ACADEMICS</span><p>Grade {profile.grade}</p></section>}
        </aside>
      </div>
    </main>
  </>;
}
