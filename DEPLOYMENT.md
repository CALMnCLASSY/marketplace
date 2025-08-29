# 🚀 Deployment Guide

## Render.com Deployment

### Backend Deployment:

1. **Connect Repository**: 
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repo: `CALMnCLASSY/marketplace`

2. **Configure Service**:
   ```
   Name: marketplace-backend
   Environment: Node
   Build Command: cd backend && npm install
   Start Command: cd backend && npm start
   ```

3. **Environment Variables**:
   ```
   NODE_ENV=production
   PORT=10000
   PAYSTACK_SECRET_KEY=sk_test_your_actual_key
   PAYSTACK_PUBLIC_KEY=pk_test_your_actual_key
   FRONTEND_URL=https://your-frontend-domain.com
   ```

4. **Advanced Settings**:
   - Auto-Deploy: Yes
   - Branch: master

### Frontend Deployment (Vercel/Netlify):

1. **Vercel**:
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   cd frontend
   vercel --prod
   ```

2. **Netlify**:
   ```bash
   # Build frontend
   cd frontend && npm run build
   
   # Deploy build folder to Netlify
   ```

### Environment Variables to Set:

**Backend (Render)**:
- `PAYSTACK_SECRET_KEY`: Your Paystack secret key
- `PAYSTACK_PUBLIC_KEY`: Your Paystack public key  
- `FRONTEND_URL`: Your frontend domain
- `NODE_ENV`: production
- `PORT`: 10000

**Frontend (Vercel/Netlify)**:
- `REACT_APP_API_URL`: Your backend domain (e.g., https://marketplace-backend.onrender.com/api)

## 🔗 Webhook Configuration

After deployment, update your Paystack webhook URL to:
```
https://your-backend-domain.onrender.com/api/payments/paystack-webhook
```

## 📱 Testing Deployment

1. Visit your frontend URL
2. Try posting an item
3. Test the purchase flow
4. Verify webhook is working

## 🔧 Troubleshooting

- **Build fails**: Check Node.js version (should be 18+)
- **App crashes**: Check environment variables are set
- **CORS errors**: Update FRONTEND_URL in backend
- **Payments fail**: Verify Paystack keys and webhook URL
