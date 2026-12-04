import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AdminPanel({ foods, orders, fetchFoods, fetchOrders, showNotice }) {
  const [users, setUsers] = useState([]);
  const [smsText, setSmsText] = useState('');
  const [newFood, setNewFood] = useState({
    name: '',
    category: 'Main Course',
    price: '',
    image: '',
    description: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id) => {
    await api.delete(`/auth/users/${id}`);
    fetchUsers();
    showNotice('User removed');
  };

  const handleAddFood = async (e) => {
    e.preventDefault();
    try {
      await api.post('/foods', { ...newFood, price: Number(newFood.price) });
      setNewFood({ name: '', category: 'Main Course', price: '', image: '', description: '' });
      fetchFoods();
      showNotice('Menu item added!');
    } catch (err) {
      showNotice(err.response?.data?.error || 'Failed to add item');
    }
  };

  const handleDeleteFood = async (id) => {
    await api.delete(`/foods/${id}`);
    fetchFoods();
    showNotice('Menu item removed');
  };

  const handleStatusChange = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status });
    fetchOrders();
    showNotice(`Order marked as ${status}`);
  };

  const handleVerifyPayment = async (id) => {
    await api.patch(`/orders/${id}/verify-payment`);
    fetchOrders();
    showNotice('Payment verified and marked Paid!');
  };

  const handleSimulateWebhook = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/orders/upi-webhook', { text: smsText });
      setSmsText('');
      fetchOrders();
      showNotice(res.data.message);
    } catch (err) {
      showNotice(err.response?.data?.error || 'Webhook match failed');
    }
  };

  const handleDeleteOrder = async (id) => {
    await api.delete(`/orders/${id}`);
    fetchOrders();
    showNotice('Order deleted');
  };

  const handleClearAllOrders = async () => {
    if (!window.confirm('Are you sure you want to delete ALL orders?')) return;
    await api.delete('/orders');
    fetchOrders();
    showNotice('All orders cleared');
  };

  return (
    <div className="admin-grid">
      <section className="cart-section">
        <h2>Add New Dish</h2>
        <form onSubmit={handleAddFood} className="checkout-form" style={{ marginTop: '12px' }}>
          <input
            type="text"
            placeholder="Dish Name"
            required
            value={newFood.name}
            onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
          />
          <select value={newFood.category} onChange={(e) => setNewFood({ ...newFood, category: e.target.value })}>
            <option value="Main Course">Main Course</option>
            <option value="Starters">Starters</option>
            <option value="Fast Food">Fast Food</option>
            <option value="Desserts">Desserts</option>
          </select>
          <input
            type="number"
            placeholder="Price (₹)"
            required
            value={newFood.price}
            onChange={(e) => setNewFood({ ...newFood, price: e.target.value })}
          />
          <input
            type="url"
            placeholder="Image URL (https://...)"
            required
            value={newFood.image}
            onChange={(e) => setNewFood({ ...newFood, image: e.target.value })}
          />
          <input
            type="text"
            placeholder="Short Description"
            required
            value={newFood.description}
            onChange={(e) => setNewFood({ ...newFood, description: e.target.value })}
          />
          <button type="submit" className="order-btn">Add to Menu</button>
        </form>

        <h3 style={{ marginTop: '24px' }}>Manage Menu Items</h3>
        {foods.map((f) => (
          <div key={f._id} className="cart-item">
            <span>{f.name} (₹{f.price})</span>
            <button className="danger-btn" onClick={() => handleDeleteFood(f._id)}>Delete</button>
          </div>
        ))}
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <section className="cart-section">
          <h2>Test Automated UPI Webhook</h2>
          <p style={{ fontSize: '13px', color: '#666', margin: '6px 0 12px' }}>
            Paste a sample bank SMS containing a pending order's 12-digit UTR to auto-verify it:
          </p>
          <form onSubmit={handleSimulateWebhook} className="checkout-form">
            <input
              type="text"
              placeholder="e.g., Rs.249 credited to your A/c via UPI Ref 412345678901"
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              required
            />
            <button type="submit" className="order-btn">Simulate Bank SMS Webhook</button>
          </form>
        </section>

        <section className="cart-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Live Customer Orders ({orders.length})</h2>
            {orders.length > 0 && (
              <button className="danger-btn" onClick={handleClearAllOrders}>Clear All</button>
            )}
          </div>
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <strong>{order.customerName} — ₹{order.totalAmount}</strong>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <select value={order.status} onChange={(e) => handleStatusChange(order._id, e.target.value)}>
                    <option value="Preparing">Preparing</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                  <button className="danger-btn" onClick={() => handleDeleteOrder(order._id)}>Delete</button>
                </div>
              </div>
              <small>{order.address}</small>
              <small>Items: {order.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}</small>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                <span className="status">
                  {order.paymentMethod === 'Online'
                    ? `${order.paymentStatus} • UTR: ${order.transactionId}`
                    : `COD • ${order.paymentStatus}`}
                </span>
                {order.paymentStatus === 'Pending Verification' && (
                  <button
                    style={{ padding: '4px 10px', fontSize: '12px', background: '#0b875b' }}
                    onClick={() => handleVerifyPayment(order._id)}
                  >
                    Verify Payment
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>

        <section className="cart-section">
          <h2>Registered Users ({users.length})</h2>
          {users.map((u) => (
            <div key={u._id} className="cart-item">
              <div>
                <strong>{u.name}</strong> <span className="badge">{u.role}</span>
                <div style={{ fontSize: '12px', color: '#666' }}>{u.email}</div>
              </div>
              {u.role !== 'admin' && (
                <button className="danger-btn" onClick={() => handleDeleteUser(u._id)}>Delete</button>
              )}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
