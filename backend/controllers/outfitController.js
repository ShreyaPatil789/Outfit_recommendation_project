import Outfit from '../models/Outfit.js';
import User from '../models/User.js';

export const recommendOutfits = async (req, res) => {
  const { email } = req.query;
  const user = await User.findOne({ email });
  const outfits = await Outfit.find();

  if (!user || !user.preferences) return res.status(400).json({ message: 'Incomplete profile' });

  const matches = outfits.filter(o => 
    o.tags.occasion.includes(user.preferences.occasions[0]) &&
    o.tags.bodyTypes.includes(user.preferences.bodyType) &&
    o.tags.sizes.includes(user.preferences.bodySize) &&
    o.tags.suitableSkinTones.includes(user.preferences.skinTone)
  );

  res.status(200).json({ recommendations: matches });
};