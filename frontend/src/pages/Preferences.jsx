import React, { useEffect, useMemo, useState } from "react";
import api from "../api";
import { useLocation, useNavigate } from "react-router-dom";

const Preferences = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const [email, setEmail] = useState(() => localStorage.getItem("email") || "");
  const [skinTone, setSkinTone] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [bodySize, setBodySize] = useState("");
  const [gender, setGender] = useState(""); 
  const [favoriteColors, setFavoriteColors] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const qEmail = query.get("email");
    if (qEmail) {
      setEmail(qEmail);
      localStorage.setItem("email", qEmail);
    }
  }, [query]);

  const colorOptions = ["black", "white", "red", "blue", "green", "yellow", "beige", "pink"];
  const occasionOptions = [
    "casual",
    "formal",
    "party",
    "wedding",
    "work",
    "office",
    "sports",
    "gym",
    "street",
    "travel",
    "vacation",
    "evening",
    "brunch",
    "festival",
    "date"
  ];
  const bodyTypes = ["slim", "athletic", "average", "curvy"];
  const bodySizes = ["XS", "S", "M", "L", "XL"];
  const skinTones = ["fair", "light", "medium", "tan", "dark"];
  const genders = ["men", "women", "unisex"]; // ✅ Added

  const toggleValue = (arr, setter, value) => {
    setter(arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await api.post("/users/preferences", {
        email,
        preferences: {
          skinTone: skinTone.toLowerCase(),
          bodyType: bodyType.toLowerCase(),
          bodySize: bodySize.toLowerCase(),
          gender: gender.toLowerCase(), // ✅ Added gender
          favoriteColors: favoriteColors.map(c => c.toLowerCase()),
          occasions: occasions.map(o => o.toLowerCase()),
        },
      });
      setMessage({ type: "success", text: "Preferences saved" });
      navigate("/recommendations?email=" + encodeURIComponent(email));
    } catch (err) {
      const text = err?.response?.data?.message || "Failed to save preferences";
      setMessage({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Your Preferences</h1>
      <form onSubmit={submit} className="space-y-6">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            className="w-full border rounded p-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
        </div>

        {/* Skin Tone / Body Type / Body Size */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Skin Tone</label>
            <select
              className="w-full border rounded p-2"
              value={skinTone}
              onChange={(e) => setSkinTone(e.target.value)}
              required
            >
              <option value="">Select</option>
              {skinTones.map(s => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Body Type</label>
            <select
              className="w-full border rounded p-2"
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value)}
              required
            >
              <option value="">Select</option>
              {bodyTypes.map(s => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Body Size</label>
            <select
              className="w-full border rounded p-2"
              value={bodySize}
              onChange={(e) => setBodySize(e.target.value)}
              required
            >
              <option value="">Select</option>
              {bodySizes.map(s => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          {/* ✅ Gender Dropdown */}
          <div>
            <label className="block text-sm font-medium mb-1">Gender</label>
            <select
              className="w-full border rounded p-2"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              required
            >
              <option value="">Select</option>
              {genders.map(g => (<option key={g} value={g}>{g}</option>))}
            </select>
          </div>
        </div>

        {/* Favorite Colors */}
        <div>
          <label className="block text-sm font-medium mb-1">Favorite Colors</label>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map(c => (
              <button
                type="button"
                key={c}
                className={`px-3 py-1 rounded border ${favoriteColors.includes(c) ? "bg-purple-600 text-white" : "bg-white"}`}
                onClick={() => toggleValue(favoriteColors, setFavoriteColors, c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Occasions */}
        <div>
          <label className="block text-sm font-medium mb-1">Occasions</label>
          <div className="flex flex-wrap gap-2">
            {occasionOptions.map(o => (
              <button
                type="button"
                key={o}
                className={`px-3 py-1 rounded border ${occasions.includes(o) ? "bg-purple-600 text-white" : "bg-white"}`}
                onClick={() => toggleValue(occasions, setOccasions, o)}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 text-white px-5 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save & See Recommendations"}
          </button>
          {message && (
            <span className={message.type === "success" ? "text-green-700" : "text-red-600"}>
              {message.text}
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default Preferences;
