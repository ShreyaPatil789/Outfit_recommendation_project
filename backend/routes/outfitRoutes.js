import express from 'express';
import { recommendOutfits } from '../controllers/outfitController.js';
const router = express.Router();

router.get('/recommend', recommendOutfits);

export default router;