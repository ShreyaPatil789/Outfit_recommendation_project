import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState(() => localStorage.getItem("email") || "");
  const [hasPrefs, setHasPrefs] = useState(null); // null = unknown, true/false loaded
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkPrefs = async () => {
      if (!email) return setHasPrefs(false);
      setLoading(true);
      try {
        // Load profile to get name and existing preferences
        const p = await api.get("/users/profile", { params: { email } });
        setProfile(p.data?.user || null);
        // Probe the recommend endpoint; if it says incomplete profile -> no prefs
        await api.get("/outfits/recommend", { params: { email } });
        setHasPrefs(true);
      } catch (e) {
        const msg = e?.response?.data?.message || "";
        if (e?.response?.status === 400 && msg.toLowerCase().includes("incomplete profile")) {
          setHasPrefs(false);
        } else {
          // For other errors, assume prefs unknown; do not block UI
          setHasPrefs(false);
        }
      } finally {
        setLoading(false);
      }
    };
    checkPrefs();
  }, [email]);

  const goPrefs = () => navigate("/preferences" + (email ? `?email=${encodeURIComponent(email)}` : ""));
  const goRecs = () => navigate("/recommendations" + (email ? `?email=${encodeURIComponent(email)}` : ""));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur sticky top-0 z-10 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-purple-700">StyleAI</Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/preferences" className="text-gray-700 hover:text-purple-700">Preferences</Link>
            <Link to="/recommendations" className="text-gray-700 hover:text-purple-700">Recommendations</Link>
            <Link to="/profile" className="flex items-center">
              <div title="Profile" className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center text-xs font-semibold">
                {(profile?.name || email || "U").charAt(0).toUpperCase()}
              </div>
            </Link>
            <button
              onClick={() => { localStorage.removeItem("token"); navigate("/users/login"); }}
              className="ml-2 px-3 py-1.5 rounded border text-gray-700 hover:bg-gray-50"
            >Logout</button>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Welcome{profile?.name ? `, ${profile.name}` : email ? `, ${email}` : ""} 👋</h1>
          <p className="text-gray-600 mt-1">Your personalized fashion hub. Set your preferences and get AI-curated outfits.</p>
        </div>

        {/* Email capture if missing */}
        {!email && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <label className="text-sm font-medium">Add your email to personalize:</label>
              <input
                type="email"
                className="border rounded p-2 w-full sm:w-64"
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                onClick={() => email && localStorage.setItem("email", email)}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >Save</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Preferences Card */}
          <section className="col-span-1 md:col-span-2 bg-white rounded-2xl border shadow-sm p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">Your Style Preferences</h2>
                <p className="text-gray-600 mt-1">Skin tone, body type/size, favorite colors, occasions.</p>
              </div>
              {loading ? (
                <span className="text-gray-500 text-sm">Checking...</span>
              ) : (
                <span className={`text-xs px-2 py-1 rounded ${hasPrefs ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {hasPrefs ? "Complete" : "Incomplete"}
                </span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={goPrefs}
                className="px-5 py-2 rounded bg-purple-600 text-white hover:bg-purple-700"
              >{hasPrefs ? "Edit Preferences" : "Add Preferences"}</button>
              <button
                onClick={goRecs}
                className="px-5 py-2 rounded border hover:bg-gray-50"
              >Recommend Outfits</button>
            </div>
          </section>

          {/* Tips/preview card */}
          <aside className="bg-gradient-to-br from-purple-600 to-pink-500 text-white rounded-2xl p-6 shadow-sm">
            <h3 className="font-semibold">Quick Tip</h3>
            <p className="text-sm text-white/90 mt-1">Better results when you add occasions and favorite colors.</p>
            <div className="mt-4 text-xs text-white/80">
              • Casual, Work, Party, Wedding
            </div>
            <div className="mt-4">
              <button onClick={goPrefs} className="px-4 py-2 bg-white/20 rounded hover:bg-white/30">Update now</button>
            </div>
          </aside>
        </div>

        {/* Advanced phase teaser */}
        <div className="mt-8 bg-white rounded-2xl border p-6">
          <h2 className="text-lg font-semibold">Virtual Try-On (Coming soon)</h2>
          <p className="text-gray-600 mt-1">Upload a photo and preview outfits on you.</p>
          <div className="mt-3 text-sm text-gray-500">We will notify you when it's available.</div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
