import React, { useState } from 'react';
import { Item } from '../types';
import { paymentsApi } from '../services/api';
import './CheckoutPage.css';

interface CheckoutPageProps {
  item: Item;
  onClose: () => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ item, onClose }) => {
  const [buyerEmail, setBuyerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!buyerEmail.trim()) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await paymentsApi.initiatePurchase(item.id, buyerEmail.trim());
      
      if (response.success) {
        // Redirect to Paystack checkout
        window.location.href = response.authorizationUrl;
      } else {
        setError('Failed to initiate payment. Please try again.');
      }
    } catch (err: any) {
      console.error('Purchase error:', err);
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-overlay">
      <div className="checkout-modal">
        <div className="checkout-header">
          <h2>🛒 Complete Your Purchase</h2>
          <button className="close-button" onClick={onClose}>
            ❌
          </button>
        </div>

        <div className="checkout-content">
          <div className="item-summary">
            {item.imageUrl && (
              <img 
                src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${item.imageUrl}`} 
                alt={item.title}
                className="checkout-item-image"
              />
            )}
            <div className="item-info">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="price-display">{formatPrice(item.price)}</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-group">
              <label htmlFor="buyerEmail">Your Email Address *</label>
              <input
                type="email"
                id="buyerEmail"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="Enter your email for payment"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}

            <div className="checkout-actions">
              <button 
                type="button" 
                className="cancel-button"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="pay-button"
                disabled={loading}
              >
                {loading ? '⏳ Processing...' : `💳 Pay ${formatPrice(item.price)}`}
              </button>
            </div>
          </form>

          <div className="payment-info">
            <p>🔒 Secure payment powered by Paystack</p>
            <p>💡 You'll be redirected to complete the payment</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
