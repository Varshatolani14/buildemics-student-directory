"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, LogOut } from "lucide-react";

export default function Header({ signedIn = false }: { signedIn?: boolean }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Buildemics directory home">
          <span className="brand-mark">B</span>
          <span>Buildemics <b>Student Directory</b></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/"><Search size={16} /> Explore</Link>
          {signedIn ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <button onClick={logout} className="nav-button"><LogOut size={16} /> Log out</button>
            </>
          ) : <Link href="/login" className="header-login">Student login</Link>}
        </nav>
      </div>
    </header>
  );
}
