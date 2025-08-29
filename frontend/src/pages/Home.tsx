import React, { useState, useEffect } from 'react';
import { Item } from '../types';
import { itemsApi } from '../services/api';
import ItemCard from '../components/ItemCard';
import './Home.css';

const Home: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await itemsApi.getItems();
      setItems(data);
    } catch (err: any) {
      console.error('Error fetching items:', err);
      setError('Failed to load items. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="home-page">
        <div className="loading-container">
          <div className="loading-spinner">⏳</div>
          <p>Loading marketplace items...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-page">
        <div className="error-container">
          <h2>⚠️ Something went wrong</h2>
          <p>{error}</p>
          <button onClick={fetchItems} className="retry-button">
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>🛍️ Welcome to Our Marketplace</h1>
        <p>Discover amazing items from local sellers</p>
        <div className="stats">
          <div className="stat">
            <span className="stat-number">{items.length}</span>
            <span className="stat-label">Items Available</span>
          </div>
          <div className="stat">
            <span className="stat-number">{items.filter(item => item.status === 'available').length}</span>
            <span className="stat-label">In Stock</span>
          </div>
        </div>
      </div>

      <div className="items-section">
        {items.length === 0 ? (
          <div className="empty-state">
            <h2>📦 No items yet</h2>
            <p>Be the first to post an item in our marketplace!</p>
            <a href="/post-item" className="cta-button">
              ➕ Post First Item
            </a>
          </div>
        ) : (
          <>
            <div className="section-header">
              <h2>📋 Available Items</h2>
              <button onClick={fetchItems} className="refresh-button">
                🔄 Refresh
              </button>
            </div>
            <div className="items-grid">
              {items.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
