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

// Automated Webhook: Extracts 12-digit UTR from bank SMS/notification text
router.post('/upi-webhook', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'SMS text is required' });

    const utrMatch = text.match(/\b\d{12}\b/);
    if (!utrMatch) {
      return res.status(400).json({ error: 'No 12-digit UTR found in message' });
    }

    const utr = utrMatch[0];
    const order = await Order.findOneAndUpdate(
      { transactionId: utr, paymentStatus: 'Pending Verification' },
      { paymentStatus: 'Paid' },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: `No pending order matched UTR ${utr}` });
    }

    res.json({ message: `Order #${order._id.slice(-6)} verified via UTR ${utr}`, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Manual Admin Payment Verification
router.patch('/:id/verify-payment', verifyAdmin, async (req, res) => {
  const updated = await Order.findByIdAndUpdate(
    req.params.id,
    { paymentStatus: 'Paid' },
    { new: true }
  );
  res.json(updated);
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
