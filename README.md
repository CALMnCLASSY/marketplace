# 🛍️ Lightweight Marketplace Platform

A simple marketplace platform where sellers can post items for a small fee and buyers can purchase them using Paystack payments.

## 🏗 Architecture

- **Frontend**: React with TypeScript
- **Backend**: Node.js with Express
- **Payments**: Paystack
- **Storage**: JSON files (no database required)
- **Authentication**: None (simplified for quick deployment)

## 📂 Project Structure

```
marketplace-app/
│
├── backend/
│   ├── server.js              # Express server
│   ├── routes/
│   │   ├── items.js           # Item management routes
│   │   └── payments.js        # Payment processing routes
│   ├── data/
│   │   ├── items.json         # Items storage
│   │   └── transactions.json  # Transaction history
│   ├── uploads/               # Image uploads
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx         # Navigation bar
│   │   │   ├── ItemCard.tsx       # Item display card
│   │   │   ├── PostItemForm.tsx   # Item posting form
│   │   │   └── CheckoutPage.tsx   # Purchase modal
│   │   ├── pages/
│   │   │   ├── Home.tsx           # Homepage with items
│   │   │   ├── PostItem.tsx       # Post item page
│   │   │   └── Success.tsx        # Payment success page
│   │   ├── services/
│   │   │   └── api.ts             # API service layer
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript types
│   │   └── App.tsx
│   └── package.json
│
└── README.md
```

## 🚀 Quick Start

### 1. Setup Backend

```bash
cd backend
npm install
```

### 2. Configure Environment

Create `backend/.env`:

```env
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key
FRONTEND_URL=http://localhost:3000
PORT=5000
```

### 3. Start Backend

```bash
cd backend
npm run dev
```

### 4. Setup Frontend

```bash
cd frontend
npm install
```

### 5. Configure Frontend Environment

Create `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 6. Start Frontend

```bash
cd frontend
npm start
```

## 🔄 How It Works

### For Sellers:
1. Fill out item posting form
2. Pay ₦100 posting fee via Paystack
3. Item appears on marketplace immediately after payment
4. Receive payments (minus 5% commission) manually from admin

### For Buyers:
1. Browse available items
2. Click "Buy Now" on desired item
3. Enter email and pay via Paystack
4. Seller gets notified to arrange delivery

### Admin Process:
1. Monitor transactions via `/api/payments/transactions`
2. Forward payments to sellers (minus commission)
3. Manual process - can be automated later

## 📊 Data Models

### Item Schema
```json
{
  "id": "item_12345",
  "title": "Nike Sneakers",
  "description": "Brand new sneakers, size 42",
  "price": 2500,
  "imageUrl": "/uploads/image.jpg",
  "sellerName": "John Doe",
  "sellerContact": "0712345678",
  "status": "available",
  "createdAt": "2025-08-29T10:30:00Z"
}
```

### Transaction Schema
```json
{
  "id": "txn_12345",
  "itemId": "item_12345",
  "buyerEmail": "buyer@gmail.com",
  "amount": 2500,
  "commission": 125,
  "sellerPayout": 2375,
  "status": "paid",
  "reference": "paystack_ref_123",
  "date": "2025-08-29T10:30:00Z",
  "sellerName": "John Doe",
  "sellerContact": "0712345678"
}
```

## 🛠 API Endpoints

### Items
- `GET /api/items` - Get all available items
- `GET /api/items/:id` - Get specific item
- `POST /api/items` - Add new item (with image upload)
- `PUT /api/items/:id/status` - Update item status

### Payments
- `POST /api/payments/initiate-posting-payment` - Create posting fee payment
- `POST /api/payments/initiate-purchase/:itemId` - Create purchase payment
- `POST /api/payments/paystack-webhook` - Handle Paystack webhooks
- `GET /api/payments/verify/:reference` - Verify payment status
- `GET /api/payments/transactions` - Get all transactions (admin)

## 🎨 Features

### ✅ Implemented
- [x] Item posting with image upload
- [x] Posting fee payment (₦100)
- [x] Item browsing and display
- [x] Purchase flow with Paystack
- [x] Payment verification
- [x] Transaction tracking
- [x] Responsive design
- [x] Payment success/failure handling

### 🔄 Future Enhancements
- [ ] User authentication
- [ ] Seller dashboard
- [ ] Order management
- [ ] Automated payouts
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] Search and filters
- [ ] Categories

## 🔧 Development Notes

### Paystack Integration
- Uses Paystack's payment initialization API
- Webhook handles automatic item listing after posting fee
- 5% commission automatically calculated
- Manual payout process for sellers

### File Storage
- Images stored in `backend/uploads/`
- JSON files in `backend/data/`
- No database required - perfect for MVP

### Security Considerations
- Webhook signature verification
- Input validation on all endpoints
- File upload restrictions (images only, 5MB max)
- CORS configuration

## 🐛 Troubleshooting

### Common Issues
1. **CORS errors**: Check backend CORS configuration
2. **Payment not processing**: Verify Paystack keys in `.env`
3. **Images not showing**: Check uploads directory permissions
4. **Webhook not working**: Ensure correct webhook URL in Paystack dashboard

### Webhook Setup
In your Paystack dashboard, set webhook URL to:
```
https://yourdomain.com/api/payments/paystack-webhook
```

## 📱 Mobile Responsive
The platform is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support or questions:
- Check the troubleshooting section
- Review API documentation
- Contact the development team

---

**Happy selling! 🛍️**
