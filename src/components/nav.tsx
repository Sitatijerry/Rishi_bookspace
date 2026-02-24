"use client";
import Link from "next/link";
import { Button } from "./ui/button";
import { createBrowserClient } from "@/lib/supabase-browser";
import { useEffect, useState } from "react";

export default function Nav() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  useEffect(() => {
    const supabase = createBrowserClient();
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email || null));
  }, []);
  async function signOut() {
    const supabase = createBrowserClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }
  return (
    <header className="flex items-center justify-between border-b px-6 py-3">
      <Link href="/" className="font-semibold">Rishi Bookspace</Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/books">Books</Link>
        <Link href="/pricing">Pricing</Link>
        {userEmail ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Button onClick={signOut} variant="outline">Sign out</Button>
          </>
        ) : (
          <>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/sign-up">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
