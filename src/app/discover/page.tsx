"use client";

import { useState, useEffect } from "react";
import { MapPin, Heart, X } from "lucide-react";

const mockUsers = [
  {
    id: "1",
    name: "Amina",
    age: 26,
    bio: "Love hiking Ngong Hills and good coffee in Westlands.",
    county: "Nairobi",
    interests: ["Hiking", "Coffee", "Travel"],
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    lat: -1.286389,
    lng: 36.817223,
  },
  {
    id: "2",
    name: "Brian",
    age: 29,
    bio: "Software engineer. Looking for someone who enjoys matatu adventures.",
    county: "Kiambu",
    interests: ["Tech", "Music", "Food"],
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    lat: -1.1714,
    lng: 36.8356,
  },
  {
    id: "3",
    name: "Faith",
    age: 24,
    bio: "Student at UoN. Church on Sundays, beach on weekends.",
    county: "Mombasa",
    interests: ["Beach", "Reading", "Church"],
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    lat: -4.0435,
    lng: 39.6682,
  },
];

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function DiscoverPage() {
  const [index, setIndex] = useState(0);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [liked, setLiked] = useState<string[]>([]);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: -1.2921, lng: 36.8219 })
    );
  }, []);

  const user = mockUsers[index];

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">No more people nearby</h2>
        <p className="mt-2 text-gray-600">Expand your radius or check back later.</p>
      </div>
    );
  }

  const dist = location
    ? Math.round(haversine(location.lat, location.lng, user.lat, user.lng))
    : null;

  const swipe = (dir: "like" | "pass") => {
    if (dir === "like") setLiked((l) => [...l, user.id]);
    setIndex((i) => i + 1);
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6">Discover Nearby</h1>
      <div className="relative rounded-3xl overflow-hidden shadow-xl bg-white">
        <img src={user.photo} alt={user.name} className="w-full h-96 object-cover" />
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-6 text-white">
          <h2 className="text-2xl font-bold">
            {user.name}, {user.age}
          </h2>
          <div className="flex items-center gap-1 text-sm opacity-90 mt-1">
            <MapPin className="w-4 h-4" />
            {user.county}
            {dist !== null && ` • ${dist} km away`}
          </div>
          <p className="mt-2 text-sm">{user.bio}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {user.interests.map((i) => (
              <span key={i} className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {i}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-10 mt-8">
        <button
          onClick={() => swipe("pass")}
          className="w-16 h-16 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center shadow-lg hover:scale-105"
        >
          <X className="w-8 h-8 text-gray-500" />
        </button>
        <button
          onClick={() => swipe("like")}
          className="w-16 h-16 rounded-full bg-rose-600 flex items-center justify-center shadow-lg hover:scale-105"
        >
          <Heart className="w-8 h-8 text-white fill-white" />
        </button>
      </div>

      {liked.length > 0 && (
        <p className="text-center mt-6 text-sm text-gray-500">
          Liked {liked.length} profile{liked.length > 1 ? "s" : ""}. Mutual matches coming with Supabase!
        </p>
      )}
    </div>
  );
}
