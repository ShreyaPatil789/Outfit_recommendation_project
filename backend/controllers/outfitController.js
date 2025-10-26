// backend/controllers/outfitController.js
import axios from "axios";
import User from "../models/User.js";
import RecommendationHistory from "../models/RecommendationHistory.js";

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:5001";

export const recommendOutfits = async (req, res) => {
  try {
    const email = (req.query.email || "").toLowerCase().trim();
    const user = await User.findOne({ email });

    if (!user || !user.preferences) {
      return res.status(400).json({ message: "Incomplete profile" });
    }

    // Convert preferences to flattened tokens (like in Python)
    // Convert preferences to flattened tokens (match dataset keys exactly)
const prefs = [];
if (user.preferences.occasions) prefs.push(...user.preferences.occasions.map(p => `occasions:${p.toLowerCase()}`));
if (user.preferences.bodyType) prefs.push(`bodyTypes:${user.preferences.bodyType.toLowerCase()}`);
if (user.preferences.bodySize) prefs.push(`sizes:${user.preferences.bodySize.toLowerCase()}`);
if (user.preferences.skinTone) prefs.push(`suitableSkinTones:${user.preferences.skinTone.toLowerCase()}`);
if (user.preferences.gender) prefs.push(`gender:${user.preferences.gender.toLowerCase()}`);
if (user.preferences.favoriteColors) prefs.push(...user.preferences.favoriteColors.map(c => `colors:${c.toLowerCase()}`));

const uniqPrefs = [...new Set(prefs)];
console.log("📩 Sending to ML:", uniqPrefs);



    // Call Python ML service
    const mlRes = await axios.post(`${ML_SERVICE_URL}/recommend`, {
      preferences: uniqPrefs,
      top_k: 5,
      gender: user.preferences.gender,
      size: user.preferences.bodySize
    });

    console.log("📤 ML service raw response:", mlRes.data);

    const recommendations = mlRes.data.recommendations || [];
    console.log("✅ Final recommendations count:", recommendations.length);

    // Save recommendation history
    try {
      await RecommendationHistory.create({
        email,
        items: recommendations.slice(0, 5).map(o => ({
          name: o.name,
          outfitId: o._id || null // might be null since ML JSON has no _id
        }))
      });
    } catch (e) {
      console.warn("⚠️ Failed to record recommendation history:", e.message);
    }

    res.status(200).json({ recommendations });
  } catch (err) {
    console.error("❌ Recommendation failed:", err.message);
    res.status(500).json({ message: "Recommendation service failed" });
  }
};
