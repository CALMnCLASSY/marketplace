import React, { useState } from 'react';
import { PostItemFormData } from '../types';
import { paymentsApi } from '../services/api';
import './PostItemForm.css';

const PostItemForm: React.FC = () => {
  const [formData, setFormData] = useState<PostItemFormData>({
    title: '',
    description: '',
    price: 0,
    sellerName: '',
    sellerContact: '',
    sellerEmail: '',
  });
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim() || !formData.description.trim() || !formData.sellerName.trim() || 
        !formData.sellerContact.trim() || !formData.sellerEmail.trim() || formData.price <= 0) {
      setError('Please fill in all required fields with valid values');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare item data for posting fee payment
      const itemData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: formData.price,
        sellerName: formData.sellerName.trim(),
        sellerContact: formData.sellerContact.trim(),
        sellerEmail: formData.sellerEmail.trim()
      };

      const response = await paymentsApi.initiatePostingPayment(
        formData.sellerEmail.trim(),
        itemData
      );
      
      if (response.success) {
        // Store form data in sessionStorage for after payment
        sessionStorage.setItem('pendingItemData', JSON.stringify(formData));
        if (image) {
          // Convert image to base64 for storage
          const reader = new FileReader();
          reader.onload = () => {
            sessionStorage.setItem('pendingItemImage', reader.result as string);
            // Redirect to Paystack checkout
            window.location.href = response.authorizationUrl;
          };
          reader.readAsDataURL(image);
        } else {
          // Redirect to Paystack checkout
          window.location.href = response.authorizationUrl;
        }
      } else {
        setError('Failed to initiate payment. Please try again.');
      }
    } catch (err: any) {
      console.error('Posting error:', err);
      setError(err.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  return (
    <div className="post-item-form">
      <div className="form-header">
        <h2>📝 Post Your Item</h2>
        <p>Fill in the details below and pay a small posting fee of ₦100 to list your item</p>
      </div>

      <form onSubmit={handleSubmit} className="item-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Item Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Nike Air Force 1 Sneakers"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your item in detail..."
              rows={4}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price (₦) *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price || ''}
              onChange={handleInputChange}
              placeholder="Enter price in Naira"
              min="1"
              step="0.01"
              required
              disabled={loading}
            />
            {formData.price > 0 && (
              <div className="price-preview">
                Preview: {formatPrice(formData.price)}
              </div>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="image">Item Image (Optional)</label>
            <input
              type="file"
              id="image"
              accept="image/*"
              onChange={handleImageChange}
              disabled={loading}
            />
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
              </div>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sellerName">Your Name *</label>
            <input
              type="text"
              id="sellerName"
              name="sellerName"
              value={formData.sellerName}
              onChange={handleInputChange}
              placeholder="Your full name"
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sellerContact">Contact Information *</label>
            <input
              type="text"
              id="sellerContact"
              name="sellerContact"
              value={formData.sellerContact}
              onChange={handleInputChange}
              placeholder="Phone number, WhatsApp, etc."
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sellerEmail">Email Address *</label>
            <input
              type="email"
              id="sellerEmail"
              name="sellerEmail"
              value={formData.sellerEmail}
              onChange={handleInputChange}
              placeholder="your.email@example.com"
              required
              disabled={loading}
            />
            <small>This email will be used for payment processing</small>
          </div>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <div className="posting-fee-info">
          <h3>💳 Posting Fee: ₦100</h3>
          <p>After clicking "Post Item & Pay", you'll be redirected to Paystack to complete the payment. Your item will be listed immediately after successful payment.</p>
        </div>

        <button 
          type="submit" 
          className="submit-button"
          disabled={loading}
        >
          {loading ? '⏳ Processing...' : '🚀 Post Item & Pay ₦100'}
        </button>
      </form>
    </div>
  );
};

export default PostItemForm;
