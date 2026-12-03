import Header from "@/components/Header";
import DirectoryClient from "@/components/DirectoryClient";
import { getDb } from "@/lib/store";
import { connection } from "next/server";
export const instant = false;

export default async function Home() {
  await connection();
  const db = await getDb();
  const profiles = db.profiles.filter((p) => p.isPublished && p.hasPublicConsent);
  return (
    <>
      <Header />
      <DirectoryClient profiles={profiles} />
    </>
  );
}
