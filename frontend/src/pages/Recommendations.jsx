import React, { useEffect, useMemo, useState } from "react";
import api, { API_BASE } from "../api";
import { useLocation, Link } from "react-router-dom";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const Recommendations = () => {
  const query = useQuery();
  const qEmail = query.get("email");
  const email = qEmail || localStorage.getItem("email") || "";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);

  // Map provided images for known outfit names
  const IMAGE_BY_NAME = {
    "Casual Denim Jacket Fit": "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTjdadJC9vAG7BX_XyPQQehUrVq6CSU5FQmN9AW_5zxs5_j9FU6YJRlc5SA5lGsrBvNt6OfUmIxlYO-RByF0EtG0Kyf08oSmtLBpRg3bV2Zka3ioJBKwKm2Pw",
    "Summer Brunch Set": "https://i2.wp.com/thefashionhousemom.com/wp-content/uploads/2024/05/Brunch-date-outfit-for-summer.jpg?resize=600%2C900&ssl=1",
    "Athleisure Jogger Combo": "https://images.meesho.com/images/products/480490785/dkyo1_512.webp",
  };

  // Fallback placeholder image for broken/invalid links (inline data URI avoids DNS/network issues)
  const PLACEHOLDER = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
      <rect width='100%' height='100%' fill='#f3f4f6'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#9ca3af' font-family='Arial' font-size='24'>Outfit</text>
    </svg>`
  );

  // We rely on the <img> onError handler to fallback to a placeholder if a URL fails.
  // Some providers block hotlinking; referrerPolicy/decoding/loading help compatibility and performance.

  useEffect(() => {
    const fetchData = async () => {
      if (!email) return;
      if (qEmail) localStorage.setItem("email", qEmail);
      setLoading(true);
      setError(null);
      try {
        // load profile for name rendering
        const p = await api.get("/users/profile", { params: { email } });
        setProfile(p.data?.user || null);
        const res = await api.get("/outfits/recommend", { params: { email } });
        setData(res.data?.recommendations || []);
      } catch (e) {
        setError(e?.response?.data?.message || "Failed to load recommendations");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [email]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Your Recommendations</h1>
        <div className="text-sm text-gray-600">{profile?.name ? `for ${profile.name}` : email ? `for ${email}` : "Provide your email in preferences first"}</div>
      </div>

      {!email && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          Please set your preferences first.
          <Link to="/preferences" className="ml-2 text-purple-700 underline">Go to Preferences →</Link>
        </div>
      )}

      {loading && <div>Loading...</div>}
      {error && <div className="text-red-600">{error}</div>}

      {!loading && !error && (
        data.length === 0 ? (
          <div className="text-gray-600">No matches yet. Try adjusting your preferences.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.map((o, idx) => {
              const raw = IMAGE_BY_NAME[o.name] || o.image || "";
              let direct = raw;
              // If Google imgres, extract imgurl param
              try {
                const u = new URL(raw);
                if (/google\./i.test(u.hostname) && u.pathname.includes('/imgres')) {
                  const imgurl = u.searchParams.get('imgurl');
                  if (imgurl && /^https?:\/\//i.test(imgurl)) direct = imgurl;
                }
              } catch (_) {}

              // Trusted hosts we can try directly without proxy
              const TRUSTED = /(^|\.)((images\.)?unsplash\.com|source\.unsplash\.com|i\.imgur\.com|images\.meesho\.com|cdn\.pixabay\.com|images\.pexels\.com|i\.pinimg\.com|pinimg\.com)$/i;
              const useDirect = (() => {
                try { const h = new URL(direct).hostname; return TRUSTED.test(h); } catch { return false; }
              })();

              const proxied = (!useDirect && direct && /^https?:\/\//i.test(direct))
                ? `${API_BASE}/image?url=${encodeURIComponent(direct)}`
                : "";

              const imgSrc = (useDirect ? direct : (proxied || direct)) || PLACEHOLDER;
              console.log("Image for", o.name, "=>", imgSrc);

              return (
              <div key={o._id || idx} className="bg-white border rounded-lg p-4 shadow-sm">
                {(imgSrc || PLACEHOLDER) && (
                  <img
                    src={imgSrc}
                    alt={o.name || "Outfit"}
                    className="w-full h-64 object-contain rounded mb-3 bg-gray-50"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (e.currentTarget.src !== PLACEHOLDER) {
                        e.currentTarget.src = PLACEHOLDER;
                      }
                    }}
                  />
                )}
                <div className="font-semibold mb-1">{o.name || "Outfit"}</div>
                {o.description && <div className="text-sm text-gray-600 mb-2">{o.description}</div>}
                {o.tags && (
                  <div className="text-xs text-gray-600 space-y-1">
                    {o.tags.occasions && <div>Occasions: {o.tags.occasions.join(", ")}</div>}
                    {o.tags.bodyTypes && <div>Body Types: {o.tags.bodyTypes.join(", ")}</div>}
                    {o.tags.sizes && <div>Sizes: {o.tags.sizes.join(", ")}</div>}
                    {o.tags.suitableSkinTones && <div>Skin Tones: {o.tags.suitableSkinTones.join(", ")}</div>}
                  </div>
                )}
              </div>
            );})}
          </div>
        )
      )}
    </div>
  );
};

export default Recommendations;
