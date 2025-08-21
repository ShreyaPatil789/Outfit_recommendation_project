import mongoose from 'mongoose';

const outfitSchema = new mongoose.Schema({
  name: String,
  image: String,
  tags: {
    suitableSkinTones: [String],
    bodyTypes: [String],
    sizes: [String],
    colors: [String],
    occasions: [String]
  }
});

export default mongoose.model('Outfit', outfitSchema);