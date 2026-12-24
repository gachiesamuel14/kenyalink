"use client";

import { useState, useEffect } from "react";
import { MapPin, Heart, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const mockUsers = [
  {
    id: "1",
    full_name: "Amina",
    age: 26,
    bio: "Love hiking Ngong Hills and good coffee in Westlands.",
    county: "Nairobi",
    interests: ["Hiking", "Coffee", "Travel"],
    photo_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
  },
  {
    id: "2",
    full_name: "Brian",
    age: 29,
    bio: "Software engineer. Looking for someone who enjoys matatu adventures.",
    county: "Kiambu",
    interests: ["Tech", "Music", "Food"],
    photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
  },
  {
    id: "3",
    full_name: "Faith",
    age: 24,
    bio: "Student at UoN. Church on Sundays, beach on weekends.",
    county: "Mombasa",
    interests: ["Beach", "Reading", "Church"],
    photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
  },
];

export default function DiscoverPage() {
  const [users, setUsers] = useState<any[]>(mockUsers);
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const loadNearby = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { data, error } = await supabase.rpc("nearby_users", {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          max_distance_meters: 100000,
        });
        if (!error && data && data.length > 0) {
          setUsers(data);
        }
        setLoading(false);
      }, () => setLoading(false));
    };
    loadNearby();
  }, [supabase]);

  const user = users[index];

  if (loading) return <div className="text-center py-20">Finding people near you...</div>;
  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">No more people nearby</h2>
        <p className="mt-2 text-gray-600">Expand your radius or check back later. Complete your profile first!</p>
      </div>
    );
  }

  const swipe = async (dir: "like" | "pass") => {
    if (dir === "like") {
      setLiked((l) => [...l, user.id]);
      const { data: { user: me } } = await supabase.auth.getUser();
      if (me) {
        await supabase.from("likes").insert({ liker_id: me.id, liked_id: user.id });
        // Check for mutual like to create match (simplified)
        const { data: mutual } = await supabase.from("likes").select("id").eq("liker_id", user.id).eq("liked_id", me.id).single();
        if (mutual) {
          await supabase.from("matches").insert({ user1_id: me.id, user2_id: user.id });
          alert("It's a match! 💕");
        }
      }
    }
    setIndex((i) => i + 1);
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6">Discover Nearby</h1>
      <div className="relative rounded-3xl overflow-hidden shadow-xl bg-white">
        <img src={user.photo_url || "https://via.placeholder.com/400"} alt={user.full_name} className="w-full h-96 object-cover" />
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-6 text-white">
          <h2 className="text-2xl font-bold">
            {user.full_name}, {user.age}
          </h2>
          <div className="flex items-center gap-1 text-sm opacity-90 mt-1">
            <MapPin className="w-4 h-4" />
            {user.county}
            {user.distance_meters && ` • ${Math.round(user.distance_meters / 1000)} km away`}
          </div>
          <p className="mt-2 text-sm">{user.bio}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {(user.interests || []).map((i: string) => (
              <span key={i} className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {i}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-10 mt-8">
        <button onClick={() => swipe("pass")} className="w-16 h-16 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center shadow-lg hover:scale-105">
          <X className="w-8 h-8 text-gray-500" />
        </button>
        <button onClick={() => swipe("like")} className="w-16 h-16 rounded-full bg-rose-600 flex items-center justify-center shadow-lg hover:scale-105">
          <Heart className="w-8 h-8 text-white fill-white" />
        </button>
      </div>

      {liked.length > 0 && (
        <p className="text-center mt-6 text-sm text-gray-500">
          Liked {liked.length} profile{liked.length > 1 ? "s" : ""}.
        </p>
      )}
    </div>
  );
}
