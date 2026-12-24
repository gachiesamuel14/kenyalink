"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";

export default function ChatPage() {
  const { matchId } = useParams();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true });
      setMessages(data || []);

      const channel = supabase
        .channel(`chat:${matchId}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `match_id=eq.${matchId}` }, (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    };
    init();
  }, [matchId, supabase]);

  const send = async () => {
    if (!input.trim() || !userId) return;
    await supabase.from("messages").insert({
      match_id: matchId,
      sender_id: userId,
      content: input.trim(),
    });
    setInput("");
  };

  return (
    <div className="max-w-md mx-auto flex flex-col h-[70vh]">
      <h1 className="text-2xl font-bold mb-4">Chat</h1>
      <div className="flex-1 overflow-y-auto space-y-2 p-4 bg-white rounded-xl shadow mb-4">
        {messages.map((m) => (
          <div key={m.id} className={`p-2 rounded-lg max-w-xs ${
            m.sender_id === userId ? "ml-auto bg-rose-600 text-white" : "bg-gray-200"
          }`}>
            {m.content}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1 p-3 border rounded-lg"
          placeholder="Type a message..."
        />
        <button onClick={send} className="bg-rose-600 text-white px-4 rounded-lg">Send</button>
      </div>
    </div>
  );
}
