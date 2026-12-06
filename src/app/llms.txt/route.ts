import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/store";
import { getSiteUrl } from "@/lib/site";

function oneLine(value: string) {
  return value.replace(/\s+/g, " ").trim().replace(/[\\[\]]/g, "\\$&");
}

export async function GET() {
  await connection();
  const site = getSiteUrl();
  const profiles = (await getDb()).profiles
    .filter((profile) => profile.isPublished && profile.hasPublicConsent)
    .sort((left, right) =>
      Number(right.isBuildemicsResearcher) - Number(left.isBuildemicsResearcher)
      || left.name.localeCompare(right.name),
    );
  const profileLines = profiles.map((profile) => {
    const url = `${site}/students/${encodeURIComponent(profile.slug)}`;
    const headline = profile.headline ? ` — ${oneLine(profile.headline)}` : "";
    const labels = [
      ...(profile.isBuildemicsResearcher ? ["Buildemics Researcher"] : []),
      ...(profile.isDemo ? ["Fictional demo"] : []),
    ];
    const suffix = labels.length ? ` (${labels.join("; ")})` : "";
    return `- [${oneLine(profile.name)}${headline}](${url})${suffix}`;
  });
  const content = [
    "# Buildemics Student Directory",
    "",
    "> A research-first directory of school students who have chosen to publish their profiles.",
    "",
    "The public profile pages are server-rendered, use stable URLs, and include Person structured data. Only published profiles with explicit consent are listed.",
    "",
    `- [Browse the student directory](${site}/)`,
    `- [XML sitemap](${site}/sitemap.xml)`,
    "",
    "## Public student profiles",
    "",
    ...(profileLines.length ? profileLines : ["No student profiles are currently public."]),
    "",
  ].join("\n");
  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
