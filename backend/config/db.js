import mongoose from 'mongoose';
import Food from '../models/Food.js';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  }
   catch (err) {
    console.error('DB Connection Error:', err);
    process.exit(1);
  }
};
