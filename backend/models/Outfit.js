import mongoose from 'mongoose';

const outfitSchema = new mongoose.Schema({
  name: String,
  image: String,
  tags: {
    suitableSkinTones: [String],
    bodyTypes: [String],
    sizes: [String],
    colors: [String],
    occasions: [String],
    // Additional facets for richer filtering
    seasons: [String], // e.g., ['summer','winter','spring','autumn']
    gender: [String], // e.g., ['men','women','unisex']
    categories: [String], // e.g., ['dress','suit','casual','athleisure']
    styles: [String], // e.g., ['minimal','boho','streetwear','classic']
  }
});

export default mongoose.model('Outfit', outfitSchema);