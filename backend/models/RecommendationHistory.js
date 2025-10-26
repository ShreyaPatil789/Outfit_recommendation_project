import mongoose from 'mongoose';

const RecommendationHistorySchema = new mongoose.Schema(
  {
    email: { type: String, required: true, index: true },
    items: [
      {
        outfitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Outfit' },
        name: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('RecommendationHistory', RecommendationHistorySchema);
