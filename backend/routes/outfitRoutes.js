import express from 'express';
import { recommendOutfits } from '../controllers/outfitController.js';
import auth from '../middleware/auth.js';
const router = express.Router();

router.get('/recommend', auth, recommendOutfits);

export default router;