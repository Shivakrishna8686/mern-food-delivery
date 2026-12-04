import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function MyOrders() {
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my-orders')
      .then((res) => setMyOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading your order history...</p>;

  return (
    <section className="cart-section" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2>My Order History ({myOrders.length})</h2>
      {myOrders.length === 0 • (
        <p className="empty" style={{ marginTop: '12px' }}>You haven't placed any orders while logged in yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
          {myOrders.map((order) => (
            <div key={order._id} className="order-card" style={{ padding: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Order #{order._id.slice(-6).toUpperCase()} ï¿½ â‚¹{order.totalAmount}</strong>
                <span className="status">{order.status}</span>
              </div>
              <small style={{ color: '#666' }}>
                {new Date(order.createdAt).toLocaleString()} ï¿½ Delivered to: {order.address}
              </small>
              <div style={{ margin: '6px 0', fontSize: '14px' }}>
                {order.items.map((i) => `${i.name} ï¿½ ${i.quantity}`).join(', ')}
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span className="badge">
                  {order.paymentMethod === 'Online' • `Paid Online (${order.transactionId})` : 'Cash on Delivery'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

