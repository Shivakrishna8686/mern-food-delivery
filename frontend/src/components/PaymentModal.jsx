import { useState } from 'react';

export default function PaymentModal({ totalAmount, onConfirm, onCancel }) {
  const [utr, setUtr] = useState('');
  const upiId = import.meta.env.VITE_UPI_ID || 'yourupi@okicici';
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('QuickBite Express')}&am=${totalAmount}&cu=INR`;
  const qrUrl = ['https:/', 'api.qrserver.com', 'v1', 'create-qr-code', '?size=200x200&data=' + encodeURIComponent(upiLink)].join('/');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{12}$/.test(utr.trim())) return;
    onConfirm(utr.trim());
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ textAlign: 'center' }}>
        <div className="modal-header">
          <h3>Scan &amp; Pay via UPI</h3>
          <button type="button" className="close-btn" onClick={onCancel}>X</button>
        </div>

        <p className="pay-amount">Payable Amount: <strong>₹{totalAmount}</strong></p>

        <div style={{ margin: '12px auto', padding: '10px', border: '1px solid #eee', borderRadius: '8px', width: 'fit-content', background: '#fff' }}>
          <img src={qrUrl} alt="UPI QR Code" width="190" height="190" />
        </div>

        <p style={{ fontSize: '13px', color: '#555', marginBottom: '8px' }}>
          UPI ID: <strong>{upiId}</strong>
        </p>

        <a
          href={upiLink}
          style={{ display: 'inline-block', fontSize: '13px', color: '#ff5200', fontWeight: '600', marginBottom: '14px', textDecoration: 'underline' }}
        >
          Open in Mobile UPI App
        </a>

        <form onSubmit={handleSubmit} className="checkout-form">
          <input
            type="text"
            placeholder="Enter 12-digit UTR / UPI Ref No."
            maxLength="12"
            pattern="\d{12}"
            title="Please enter the exact 12-digit UPI transaction reference number"
            value={utr}
            onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))}
            required
          />
          <button type="submit" className="order-btn">
            Submit UTR &amp; Place Order
          </button>
        </form>
      </div>
    </div>
  );
}
