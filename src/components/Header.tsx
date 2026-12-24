"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-rose-600">KenyaLink</Link>
        <nav className="space-x-4 flex items-center text-sm sm:text-base">
          <Link href="/discover" className="hover:text-rose-600">Discover</Link>
          <Link href="/matches" className="hover:text-rose-600">Matches</Link>
          <Link href="/profile" className="hover:text-rose-600">Profile</Link>
          {user ? (
            <button onClick={logout} className="text-gray-600 hover:text-rose-600">Logout</button>
          ) : (
            <>
              <Link href="/login" className="hover:text-rose-600">Login</Link>
              <Link href="/signup" className="bg-rose-600 text-white px-3 py-1 rounded-full">Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
