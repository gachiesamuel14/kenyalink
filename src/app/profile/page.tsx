"use client";

import { useState } from "react";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [county, setCounty] = useState("Nairobi");

  const save = () => {
    alert("Profile saved locally (connect to Supabase for real persistence)");
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
      <div className="space-y-4">
        <input
          className="w-full p-3 border rounded-lg"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="w-full p-3 border rounded-lg"
          placeholder="Age"
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />
        <select
          className="w-full p-3 border rounded-lg"
          value={county}
          onChange={(e) => setCounty(e.target.value)}
        >
          {["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Kiambu", "Eldoret", "Thika"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <textarea
          className="w-full p-3 border rounded-lg"
          rows={4}
          placeholder="Bio..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
        <button
          onClick={save}
          className="w-full bg-rose-600 text-white py-3 rounded-lg font-semibold"
        >
          Save Profile
        </button>
      </div>
      <p className="text-sm text-gray-500 mt-4">
        Location will be captured via GPS. Photos via Supabase Storage.
      </p>
    </div>
  );
}
