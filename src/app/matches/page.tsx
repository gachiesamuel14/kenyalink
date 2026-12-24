"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function MatchesPage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("matches")
        .select(`
          id,
          user1:profiles!matches_user1_id_fkey(id, full_name, photo_url),
          user2:profiles!matches_user2_id_fkey(id, full_name, photo_url)
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);
      setMatches(data || []);
      setLoading(false);
    };
    load();
  }, [supabase]);

  if (loading) return <div className="text-center py-20">Loading matches...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Your Matches</h1>
      {matches.length === 0 ? (
        <p className="text-gray-600">No matches yet. Go discover people nearby!</p>
      ) : (
        <div className="grid gap-4">
          {matches.map((m) => {
            const other = m.user1?.id === (supabase as any).auth?.user?.id ? m.user2 : m.user1;
            // Simplified: just show both for now
            return (
              <div key={m.id} className="flex items-center gap-4 p-4 bg-white rounded-xl shadow">
                <img src={m.user1?.photo_url || "https://via.placeholder.com/64"} alt="" className="w-16 h-16 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="font-semibold">{m.user1?.full_name} & {m.user2?.full_name}</p>
                  <Link href={`/chat/${m.id}`} className="text-rose-600 text-sm hover:underline">Chat</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
