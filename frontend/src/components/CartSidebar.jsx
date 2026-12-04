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

          <form onSubmit={placeOrder} className="checkout-form">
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
            <button type="submit" className="order-btn">Place Order</button>
          </form>
        </>
      )}

      <div className="orders-list">
        <h3>Recent Orders</h3>
        {orders.map((order) => (
          <div key={order._id} className="order-card">
            <div><strong>{order.customerName}</strong> � ₹{order.totalAmount}</div>
            <small>{order.address}</small>
            <span className="status">{order.status}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
