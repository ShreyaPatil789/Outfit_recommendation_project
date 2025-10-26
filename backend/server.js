import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import outfitRoutes from './routes/outfitRoutes.js';
import imageProxy from './routes/imageProxy.js';
import cors from "cors"
dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173", 
  credentials: true               
}));
app.use('/api/users', userRoutes);
app.use('/api/outfits', outfitRoutes);
app.use('/api/image', imageProxy);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));