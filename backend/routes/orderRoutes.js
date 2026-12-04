import express from 'express';
import Order from '../models/Order.js';
import { verifyAdmin, verifyUser, optionalUser } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/my-orders', verifyUser, async (req, res) => {
  const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

router.post('/', optionalUser, async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      userId: req.user ? req.user.id : null
    };
    const savedOrder = await Order.create(orderData);
    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/status', verifyAdmin, async (req, res) => {
  const updated = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(updated);
});

router.delete('/', verifyAdmin, async (req, res) => {
  await Order.deleteMany({});
  res.json({ message: 'All orders cleared' });
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.json({ message: 'Order deleted' });
});

export default router;
