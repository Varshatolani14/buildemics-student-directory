import Header from "@/components/Header";
import DirectoryClient from "@/components/DirectoryClient";
import { getDb } from "@/lib/store";
export default async function Home() {
  const db = getDb();
  const profiles = db.profiles.filter((p) => p.isPublished && p.hasPublicConsent);
  return (
    <>
      <Header />
      <DirectoryClient profiles={profiles} />
    </>
  );
}
