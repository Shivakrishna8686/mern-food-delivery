import { useState, useEffect } from 'react';
import api from './api/axios';
import Navbar from './components/Navbar';
import MenuSection from './components/MenuSection';
import CartSidebar from './components/CartSidebar';
import AuthForm from './components/AuthForm';
import AdminPanel from './components/AdminPanel';
import MyOrders from './components/MyOrders';
import './App.css';

export default function App() {
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('menu');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchFoods();
    fetchOrders();
  }, []);

  const showNotice = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  const fetchFoods = async () => {
    const res = await api.get('/foods');
    setFoods(res.data);
  };

  const fetchOrders = async () => {
    const res = await api.get('/orders');
    setOrders(res.data);
  };

  const handleAuthSuccess = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setCustomerName(data.user.name);
    setView('menu');
    showNotice(`Welcome, ${data.user.name}!`);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('menu');
    showNotice('Logged out');
  };

  const categories = ['All', ...new Set(foods.map((f) => f.category))];
  const filteredFoods = foods.filter((food) => {
    const matchesCategory = selectedCategory === 'All' || food.category === selectedCategory;
    const matchesSearch =
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (food) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === food._id);
      if (existing) {
        return prev.map((item) =>
          item._id === food._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...food, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item._id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const placeOrder = async (paymentDetails) => {
    await api.post('/orders', {
      customerName,
      address,
      items: cart.map(({ name, price, quantity }) => ({ name, price, quantity })),
      totalAmount,
      ...paymentDetails
    });
    setCart([]);
    setAddress('');
    fetchOrders();
    showNotice(
      paymentDetails.paymentMethod === 'Online'
        ? `Payment successful (${paymentDetails.transactionId})! Order placed.`
        : 'Order placed successfully!'
    );
  };

  return (
    <div className="container">
      <Navbar view={view} setView={setView} user={user} logout={logout} />

      {message && <div className="alert">{message}</div>}

      {view === 'auth' && <AuthForm onSuccess={handleAuthSuccess} showNotice={showNotice} />}

      {view === 'my-orders' && user && <MyOrders />}

      {view === 'admin' && user?.role === 'admin' && (
        <AdminPanel
          foods={foods}
          orders={orders}
          fetchFoods={fetchFoods}
          fetchOrders={fetchOrders}
          showNotice={showNotice}
        />
      )}

      {view === 'menu' && (
        <div className="main-grid">
          <MenuSection
            foods={filteredFoods}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            addToCart={addToCart}
          />
          <CartSidebar
            cart={cart}
            updateQuantity={updateQuantity}
            totalAmount={totalAmount}
            customerName={customerName}
            setCustomerName={setCustomerName}
            address={address}
            setAddress={setAddress}
            placeOrder={placeOrder}
            orders={orders}
          />
        </div>
      )}
    </div>
  );
}
