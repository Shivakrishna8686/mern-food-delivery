import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  customerName: { type: String, required: true },
  address: { type: String, required: true },
  items: [
    {
      name: String,
      price: Number,
      quantity: Number
    }
  ],
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['COD', 'Online'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Pending Verification', 'Paid'], default: 'Pending' },
  transactionId: { type: String, default: '' },
  status: { type: String, default: 'Preparing' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Order', orderSchema);
