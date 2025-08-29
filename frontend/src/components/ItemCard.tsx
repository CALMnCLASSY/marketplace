import React, { useState } from 'react';
import { Item } from '../types';
import CheckoutPage from './CheckoutPage';
import './ItemCard.css';

interface ItemCardProps {
  item: Item;
}

const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const [showCheckout, setShowCheckout] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  const handleBuyClick = () => {
    setShowCheckout(true);
  };

  const handleCloseCheckout = () => {
    setShowCheckout(false);
  };

  return (
    <>
      <div className="item-card">
        <div className="item-image-container">
          {item.imageUrl ? (
            <img 
              src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${item.imageUrl}`} 
              alt={item.title}
              className="item-image"
            />
          ) : (
            <div className="item-image-placeholder">
              📦 No Image
            </div>
          )}
          <div className="item-status">
            {item.status === 'available' ? '✅ Available' : '❌ Sold'}
          </div>
        </div>
        
        <div className="item-content">
          <h3 className="item-title">{item.title}</h3>
          <p className="item-description">{item.description}</p>
          
          <div className="item-details">
            <div className="item-price">{formatPrice(item.price)}</div>
            <div className="item-seller">
              <strong>Seller:</strong> {item.sellerName}
            </div>
            <div className="item-contact">
              <strong>Contact:</strong> {item.sellerContact}
            </div>
          </div>
          
          {item.status === 'available' && (
            <button 
              className="buy-button"
              onClick={handleBuyClick}
            >
              🛒 Buy Now
            </button>
          )}
          
          {item.status === 'sold' && (
            <div className="sold-badge">
              SOLD OUT
            </div>
          )}
        </div>
      </div>

      {showCheckout && (
        <CheckoutPage 
          item={item}
          onClose={handleCloseCheckout}
        />
      )}
    </>
  );
};

export default ItemCard;
