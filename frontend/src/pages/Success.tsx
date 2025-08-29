import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paymentsApi } from '../services/api';
import './Success.css';

const Success: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'failed' | 'unknown'>('unknown');
  const [paymentType, setPaymentType] = useState<'posting' | 'purchase' | 'unknown'>('unknown');

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const reference = urlParams.get('reference');
    const type = urlParams.get('type');
    
    if (type) {
      setPaymentType(type as 'posting' | 'purchase');
    }

    if (reference) {
      verifyPayment(reference);
    } else {
      setLoading(false);
      setPaymentStatus('failed');
    }
  }, [location]);

  const verifyPayment = async (reference: string) => {
    try {
      const response = await paymentsApi.verifyPayment(reference);
      
      if (response.status && response.data.status === 'success') {
        setPaymentStatus('success');
      } else {
        setPaymentStatus('failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setPaymentStatus('failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handlePostAnother = () => {
    navigate('/post-item');
  };

  if (loading) {
    return (
      <div className="success-page">
        <div className="success-container">
          <div className="loading-content">
            <div className="loading-spinner">⏳</div>
            <h2>Verifying Payment...</h2>
            <p>Please wait while we confirm your payment</p>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <div className="success-page">
        <div className="success-container">
          <div className="failure-content">
            <div className="failure-icon">❌</div>
            <h2>Payment Failed</h2>
            <p>Unfortunately, your payment could not be processed. Please try again.</p>
            <div className="action-buttons">
              <button onClick={handleGoHome} className="home-button">
                🏠 Go Home
              </button>
              {paymentType === 'posting' && (
                <button onClick={handlePostAnother} className="retry-button">
                  🔄 Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="success-page">
      <div className="success-container">
        <div className="success-content">
          <div className="success-icon">✅</div>
          
          {paymentType === 'posting' ? (
            <>
              <h2>🎉 Item Posted Successfully!</h2>
              <p>Your posting fee has been paid and your item is now live on the marketplace.</p>
              <div className="success-details">
                <div className="detail-item">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">✅ Active & Visible</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">What's Next:</span>
                  <span className="detail-value">Buyers can now see and purchase your item</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2>🎉 Purchase Successful!</h2>
              <p>Your payment has been processed successfully. The seller will be notified to arrange delivery.</p>
              <div className="success-details">
                <div className="detail-item">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">✅ Payment Confirmed</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">What's Next:</span>
                  <span className="detail-value">The seller will contact you for delivery</span>
                </div>
              </div>
            </>
          )}

          <div className="action-buttons">
            <button onClick={handleGoHome} className="home-button">
              🏠 Browse More Items
            </button>
            {paymentType === 'posting' && (
              <button onClick={handlePostAnother} className="post-button">
                ➕ Post Another Item
              </button>
            )}
          </div>

          <div className="additional-info">
            <h3>📞 Need Help?</h3>
            <p>If you have any questions or concerns, please contact our support team.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;
