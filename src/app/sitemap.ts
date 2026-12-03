import type { MetadataRoute } from "next";
import { getDb } from "@/lib/store";
import { getSiteUrl } from "@/lib/site";
export default function sitemap():MetadataRoute.Sitemap {
  const profiles=getDb().profiles.filter(p=>p.isPublished&&p.hasPublicConsent);
  const site=getSiteUrl();
  return [{url:site,lastModified:new Date(),changeFrequency:"daily",priority:1},...profiles.map(p=>({url:`${site}/students/${p.slug}`,lastModified:p.updatedAt,changeFrequency:"weekly" as const,priority:.8}))];
}
