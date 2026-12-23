import Link from "next/link";

export default function Home() {
  return (
    <div className="text-center py-16">
      <h1 className="text-5xl font-bold mb-4 text-rose-600">KenyaLink</h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
        Connect with people near you across Kenya. From Nairobi to Mombasa, Kisumu to Eldoret —
        find matches based on location, interests, and more.
      </p>
      <div className="flex justify-center gap-4">
        <Link
          href="/discover"
          className="bg-rose-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-rose-700"
        >
          Start Discovering
        </Link>
        <Link
          href="/profile"
          className="border border-rose-600 text-rose-600 px-8 py-3 rounded-full font-semibold hover:bg-rose-50"
        >
          Create Profile
        </Link>
      </div>
      <div className="mt-16 grid md:grid-cols-3 gap-8 text-left">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-bold text-lg mb-2">Location-Based</h3>
          <p>Find people in your county or within a set distance using GPS.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-bold text-lg mb-2">Kenyan Vibes</h3>
          <p>Filters for tribe, religion, student/professional mode, and Sheng support.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="font-bold text-lg mb-2">Safe & Real-time</h3>
          <p>Chat with matches, report issues, and upgrade with M-Pesa later.</p>
        </div>
      </div>
    </div>
  );
}
