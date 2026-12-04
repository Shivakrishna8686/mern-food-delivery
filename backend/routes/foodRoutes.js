import express from 'express';
import Food from '../models/Food.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const foods = await Food.find();
  res.json(foods);
});

router.post('/', verifyAdmin, async (req, res) => {
  try {
    const food = await Food.create(req.body);
    res.status(201).json(food);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  await Food.findByIdAndDelete(req.params.id);
  res.json({ message: 'Item deleted' });
});

export default router;
