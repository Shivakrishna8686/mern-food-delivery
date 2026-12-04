import { useState } from 'react';
import api from '../api/axios';

export default function AuthForm({ onSuccess, showNotice }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const res = await api.post(endpoint, form);
      onSuccess(res.data);
    } catch (err) {
      showNotice(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="auth-card">
      <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
      <p className="hint">Tip: Register with <strong>admin@quickbite.com</strong> to unlock the Admin Panel.</p>
      <form onSubmit={handleSubmit} className="checkout-form">
        {isRegister && (
          <input
            type="text"
            placeholder="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}
        <input
          type="email"
          placeholder="Email Address"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit" className="order-btn">{isRegister ? 'Sign Up' : 'Login'}</button>
      </form>
      <p className="switch-auth" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
      </p>
    </div>
  );
}

