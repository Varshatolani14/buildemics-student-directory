import Link from "next/link";
export default function NotFound(){return <main className="not-found"><span>404</span><h1>This profile is not publicly available.</h1><p>It may be a draft, private, or its public consent was withdrawn.</p><Link href="/">Explore the directory</Link></main>}
