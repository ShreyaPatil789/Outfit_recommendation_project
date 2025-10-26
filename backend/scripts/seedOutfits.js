// backend/scripts/seedOutfits.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import Outfit from "../models/Outfit.js"; // adjust path if needed

dotenv.config();

async function run() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      console.error("❌ MONGO_URI not set in .env");
      process.exit(1);
    }

    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB");

    // Read dataset JSON
    const filePath = path.resolve("./data/outfits_dataset.json");
    const rawData = fs.readFileSync(filePath);
    const outfits = JSON.parse(rawData);

    console.log("📦 Outfits loaded from JSON:", outfits.length);


    // Clear old outfits
    await Outfit.deleteMany({});
    console.log("🧹 Cleared old outfits");

    // Insert all outfits
    await Outfit.insertMany(outfits);
    console.log(`🎉 Seeding complete. Inserted outfits: ${outfits.length}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding:", err);
    process.exit(1);
  }
}

run();
