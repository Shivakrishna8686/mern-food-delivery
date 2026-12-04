import { useState } from 'react';
import PaymentModal from './PaymentModal';

export default function CartSidebar({
  cart,
  updateQuantity,
  totalAmount,
  customerName,
  setCustomerName,
  address,
  setAddress,
  placeOrder,
  orders
}) {
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [showGateway, setShowGateway] = useState(false);

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!cart.length || !customerName || !address) return;
    if (paymentMethod === 'Online') {
      setShowGateway(true);
    } else {
      placeOrder({ paymentMethod: 'COD', paymentStatus: 'Pending', transactionId: '' });
    }
  };

  const handleOnlineSuccess = (utr) => {
    setShowGateway(false);
    placeOrder({ paymentMethod: 'Online', paymentStatus: 'Pending Verification', transactionId: utr });
  };

  return (
    <aside className="cart-section">
      <h2>Your Cart ({cart.reduce((sum, i) => sum + i.quantity, 0)})</h2>
      {cart.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item._id} className="cart-item">
              <div>
                <strong>{item.name}</strong>
                <div>₹{item.price} x {item.quantity}</div>
              </div>
              <div className="qty-controls">
                <button onClick={() => updateQuantity(item._id, -1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, 1)}>+</button>
              </div>
            </div>
          ))}
          <div className="total">Total: ₹{totalAmount}</div>

          <form onSubmit={handleCheckoutSubmit} className="checkout-form">
            <input
              type="text"
              placeholder="Your Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Delivery Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="COD">Cash on Delivery (COD)</option>
              <option value="Online">Pay via UPI QR (Instant Transfer)</option>
            </select>
            <button type="submit" className="order-btn">
              {paymentMethod === 'Online' ? `Show UPI QR (₹${totalAmount})` : 'Place Order'}
            </button>
          </form>
        </>
      )}

      {showGateway && (
        <PaymentModal
          totalAmount={totalAmount}
          onConfirm={handleOnlineSuccess}
          onCancel={() => setShowGateway(false)}
        />
      )}

      <div className="orders-list">
        <h3>Recent Orders</h3>
        {orders.slice(0, 5).map((order) => (
          <div key={order._id} className="order-card">
            <div><strong>{order.customerName}</strong> — ₹{order.totalAmount}</div>
            <small>{order.address}</small>
            <span className="status">{order.status} • {order.paymentStatus}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
