import { useState, useEffect, useCallback } from 'react';
import api from './api/axios';
import Navbar from './components/Navbar';
import MenuSection from './components/MenuSection';
import CartSidebar from './components/CartSidebar';
import AuthForm from './components/AuthForm';
import AdminPanel from './components/AdminPanel';
import MyOrders from './components/MyOrders';
import './App.css';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export default function App() {
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('menu');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    const expiresAt = Number(localStorage.getItem('expiresAt'));
    if (!savedUser || !expiresAt || Date.now() > expiresAt) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('expiresAt');
      return null;
    }
    return JSON.parse(savedUser);
  });

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');

  const showNotice = useCallback((msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  }, []);

  const logout = useCallback((noticeText = 'Logged out') => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('expiresAt');
    setUser(null);
    setCustomerName('');
    setView('menu');
    showNotice(noticeText);
  }, [showNotice]);

  useEffect(() => {
    fetchFoods();
    fetchOrders();
  }, []);

  // 1. Forced logout timer after 1 day (24 hours)
  useEffect(() => {
    if (!user) return;

    const expiresAt = Number(localStorage.getItem('expiresAt'));
    const remainingTime = expiresAt - Date.now();

    if (remainingTime <= 0) {
      logout('Session expired after 24 hours. Please log in again.');
      return;
    }

    const timer = setTimeout(() => {
      logout('Session expired after 24 hours. Please log in again.');
    }, remainingTime);

    return () => clearTimeout(timer);
  }, [user, logout]);

  // 2. Instant multi-tab sync + 401 expiry listener
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        if (!e.newValue) {
          setUser(null);
          setCustomerName('');
          setView('menu');
          showNotice('Logged out from another tab');
        } else {
          const syncedUser = JSON.parse(e.newValue);
          setUser(syncedUser);
          setCustomerName(syncedUser.name);
          setView('menu');
          showNotice(`Signed in as ${syncedUser.name}`);
        }
      }
    };

    const handleSessionExpired = () => {
      logout('Session expired. Please log in again.');
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('session-expired', handleSessionExpired);
    };
  }, [logout, showNotice]);

  const fetchFoods = async () => {
    const res = await api.get('/foods');
    setFoods(res.data);
  };

  const fetchOrders = async () => {
    const res = await api.get('/orders');
    setOrders(res.data);
  };

  const handleAuthSuccess = (data) => {
    const expiresAt = Date.now() + ONE_DAY_MS;
    localStorage.setItem('token', data.token);
    localStorage.setItem('expiresAt', expiresAt.toString());
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setCustomerName(data.user.name);
    setView('menu');
    showNotice(`Welcome, ${data.user.name}!`);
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
      <Navbar view={view} setView={setView} user={user} logout={() => logout()} />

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
