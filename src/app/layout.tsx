import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KenyaLink - Connect Nearby in Kenya",
  description: "Location-based dating app for people in Kenya. Find matches near you.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="bg-white shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-rose-600">KenyaLink</h1>
            <nav className="space-x-4">
              <a href="/discover" className="hover:text-rose-600">Discover</a>
              <a href="/matches" className="hover:text-rose-600">Matches</a>
              <a href="/profile" className="hover:text-rose-600">Profile</a>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
