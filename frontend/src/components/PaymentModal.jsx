import { useState } from 'react';

export default function PaymentModal({ totalAmount, onConfirm, onCancel }) {
  const [method, setMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  const handlePay = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const txnId = 'TXN' + Math.floor(100000000 + Math.random() * 900000000);
      setProcessing(false);
      onConfirm(txnId);
    }, 1200);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>QuickBite Secure Pay</h3>
          <button type="button" className="close-btn" onClick={onCancel}>âœ•</button>
        </div>
        <p className="pay-amount">Amount Payable: <strong>â‚¹{totalAmount}</strong></p>

        <div className="pay-tabs">
          <button type="button" className={method === 'UPI' ? 'pill active' : 'pill'} onClick={() => setMethod('UPI')}>
            UPI / QR
          </button>
          <button type="button" className={method === 'Card' ? 'pill active' : 'pill'} onClick={() => setMethod('Card')}>
            Credit / Debit Card
          </button>
        </div>

        <form onSubmit={handlePay} className="checkout-form" style={{ marginTop: '14px' }}>
          {method === 'UPI' ? (
            <input
              type="text"
              placeholder="Enter UPI ID (e.g., shiva@okicici)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              required
            />
          ) : (
            <>
              <input
                type="text"
                placeholder="Card Number (16 digits)"
                maxLength="16"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                required
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <input type="text" placeholder="MM/YY" maxLength="5" required style={{ flex: 1 }} />
                <input type="password" placeholder="CVV" maxLength="3" required style={{ flex: 1 }} />
              </div>
            </>
          )}
          <button type="submit" className="order-btn" disabled={processing}>
            {processing ? 'Processing Payment...' : `Pay â‚¹${totalAmount} Now`}
          </button>
        </form>
      </div>
    </div>
  );
}

