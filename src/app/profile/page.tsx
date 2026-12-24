"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const COUNTIES = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Kiambu", "Eldoret", "Thika", "Machakos", "Kakamega", "Nyeri"];

export default function ProfilePage() {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [county, setCounty] = useState("Nairobi");
  const [tribe, setTribe] = useState("");
  const [religion, setReligion] = useState("");
  const [interests, setInterests] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (data) {
        setFullName(data.full_name || "");
        setAge(data.age?.toString() || "");
        setBio(data.bio || "");
        setCounty(data.county || "Nairobi");
        setTribe(data.tribe || "");
        setReligion(data.religion || "");
        setInterests((data.interests || []).join(", "));
        setPhotoUrl(data.photo_url || "");
      }
    };
    load();
  }, [supabase, router]);

  const save = async () => {
    setLoading(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const location = `POINT(${pos.coords.longitude} ${pos.coords.latitude})`;
      const interestsArr = interests.split(",").map(i => i.trim()).filter(Boolean);

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName,
        age: parseInt(age) || null,
        bio,
        county,
        tribe,
        religion,
        interests: interestsArr,
        photo_url: photoUrl,
        location: location,
        updated_at: new Date().toISOString(),
      });

      if (error) setMessage("Error: " + error.message);
      else setMessage("Profile saved! Location updated.");
      setLoading(false);
    }, () => {
      // Fallback without precise location
      const interestsArr = interests.split(",").map(i => i.trim()).filter(Boolean);
      supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName,
        age: parseInt(age) || null,
        bio,
        county,
        tribe,
        religion,
        interests: interestsArr,
        photo_url: photoUrl,
        updated_at: new Date().toISOString(),
      }).then(({ error }) => {
        if (error) setMessage("Error: " + error.message);
        else setMessage("Profile saved (location permission denied)");
        setLoading(false);
      });
    });
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
      <div className="space-y-4">
        <input className="w-full p-3 border rounded-lg" placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <input className="w-full p-3 border rounded-lg" placeholder="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        <select className="w-full p-3 border rounded-lg" value={county} onChange={(e) => setCounty(e.target.value)}>
          {COUNTIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input className="w-full p-3 border rounded-lg" placeholder="Tribe (optional)" value={tribe} onChange={(e) => setTribe(e.target.value)} />
        <input className="w-full p-3 border rounded-lg" placeholder="Religion (optional)" value={religion} onChange={(e) => setReligion(e.target.value)} />
        <input className="w-full p-3 border rounded-lg" placeholder="Interests (comma separated)" value={interests} onChange={(e) => setInterests(e.target.value)} />
        <input className="w-full p-3 border rounded-lg" placeholder="Photo URL" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
        <textarea className="w-full p-3 border rounded-lg" rows={4} placeholder="Bio..." value={bio} onChange={(e) => setBio(e.target.value)} />
        <button onClick={save} disabled={loading} className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50">
          {loading ? "Saving..." : "Save Profile"}
        </button>
        {message && <p className="text-sm text-center">{message}</p>}
      </div>
      <p className="text-sm text-gray-500 mt-4">
        Allow location access to enable nearby matching. Use a public photo URL for now (Supabase Storage next).
      </p>
    </div>
  );
}
