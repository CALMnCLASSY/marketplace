const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Paystack configuration
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY;
const POSTING_FEE = 100; // 100 Naira posting fee
const COMMISSION_RATE = 0.05; // 5% commission

// Helper function to read/write JSON files
const readJsonFile = (filename) => {
    const filePath = path.join(__dirname, '../data', filename);
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify([], null, 2));
            return [];
        }
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
        return [];
    }
};

const writeJsonFile = (filename, data) => {
    const filePath = path.join(__dirname, '../data', filename);
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`Error writing ${filename}:`, error);
        return false;
    }
};

// POST /initiate-posting-payment - Create payment link for posting fee
router.post('/initiate-posting-payment', async (req, res) => {
    try {
        const { sellerEmail, itemData } = req.body;
        
        if (!sellerEmail || !itemData) {
            return res.status(400).json({ error: 'Seller email and item data are required' });
        }

        const reference = 'posting_' + crypto.randomBytes(16).toString('hex');

        const paymentData = {
            email: sellerEmail,
            amount: POSTING_FEE * 100, // Paystack expects amount in kobo
            reference: reference,
            callback_url: `${process.env.FRONTEND_URL}/success?type=posting`,
            metadata: {
                type: 'posting_fee',
                itemData: JSON.stringify(itemData)
            }
        };

        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            paymentData,
            {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data.status) {
            res.json({
                success: true,
                authorizationUrl: response.data.data.authorization_url,
                reference: reference
            });
        } else {
            res.status(400).json({ error: 'Failed to initialize payment' });
        }
    } catch (error) {
        console.error('Payment initialization error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to initialize payment' });
    }
});

// POST /initiate-purchase/:itemId - Create payment link for item purchase
router.post('/initiate-purchase/:itemId', async (req, res) => {
    try {
        const { itemId } = req.params;
        const { buyerEmail } = req.body;
        
        if (!buyerEmail) {
            return res.status(400).json({ error: 'Buyer email is required' });
        }

        // Get item details
        const items = readJsonFile('items.json');
        const item = items.find(item => item.id === itemId);
        
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        
        if (item.status !== 'available') {
            return res.status(400).json({ error: 'Item is not available for purchase' });
        }

        const reference = 'purchase_' + crypto.randomBytes(16).toString('hex');

        const paymentData = {
            email: buyerEmail,
            amount: item.price * 100, // Paystack expects amount in kobo
            reference: reference,
            callback_url: `${process.env.FRONTEND_URL}/success?type=purchase`,
            metadata: {
                type: 'item_purchase',
                itemId: itemId,
                sellerName: item.sellerName,
                sellerContact: item.sellerContact
            }
        };

        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            paymentData,
            {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data.status) {
            res.json({
                success: true,
                authorizationUrl: response.data.data.authorization_url,
                reference: reference,
                item: item
            });
        } else {
            res.status(400).json({ error: 'Failed to initialize payment' });
        }
    } catch (error) {
        console.error('Purchase initialization error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to initialize purchase' });
    }
});

// POST /paystack-webhook - Handle Paystack webhook events
router.post('/paystack-webhook', (req, res) => {
    try {
        // Verify webhook signature
        const signature = req.headers['x-paystack-signature'];
        const body = JSON.stringify(req.body);
        const hash = crypto.createHmac('sha512', PAYSTACK_SECRET_KEY).update(body).digest('hex');
        
        if (signature !== hash) {
            return res.status(400).json({ error: 'Invalid signature' });
        }

        const event = req.body;
        
        if (event.event === 'charge.success') {
            const { reference, metadata, customer, amount } = event.data;
            
            if (metadata.type === 'posting_fee') {
                // Handle posting fee payment success
                const itemData = JSON.parse(metadata.itemData);
                
                // Add item to items.json
                const items = readJsonFile('items.json');
                const newItem = {
                    id: 'item_' + crypto.randomBytes(8).toString('hex'),
                    ...itemData,
                    status: 'available',
                    createdAt: new Date().toISOString()
                };
                
                items.push(newItem);
                writeJsonFile('items.json', items);
                
                console.log(`✅ Item posted successfully: ${newItem.title}`);
                
            } else if (metadata.type === 'item_purchase') {
                // Handle item purchase success
                const itemId = metadata.itemId;
                
                // Update item status to sold
                const items = readJsonFile('items.json');
                const itemIndex = items.findIndex(item => item.id === itemId);
                
                if (itemIndex !== -1) {
                    items[itemIndex].status = 'sold';
                    items[itemIndex].soldAt = new Date().toISOString();
                    writeJsonFile('items.json', items);
                }
                
                // Record transaction
                const transactions = readJsonFile('transactions.json');
                const newTransaction = {
                    id: 'txn_' + crypto.randomBytes(8).toString('hex'),
                    itemId: itemId,
                    buyerEmail: customer.email,
                    amount: amount / 100, // Convert from kobo to naira
                    commission: (amount / 100) * COMMISSION_RATE,
                    sellerPayout: (amount / 100) * (1 - COMMISSION_RATE),
                    status: 'paid',
                    reference: reference,
                    date: new Date().toISOString(),
                    sellerName: metadata.sellerName,
                    sellerContact: metadata.sellerContact
                };
                
                transactions.push(newTransaction);
                writeJsonFile('transactions.json', transactions);
                
                console.log(`✅ Purchase completed: Item ${itemId} bought by ${customer.email}`);
                console.log(`💰 Seller payout: ₦${newTransaction.sellerPayout}`);
            }
        }
        
        res.status(200).json({ message: 'Webhook processed successfully' });
        
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});

// GET /transactions - Get all transactions (admin endpoint)
router.get('/transactions', (req, res) => {
    try {
        const transactions = readJsonFile('transactions.json');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

// GET /verify/:reference - Verify payment status
router.get('/verify/:reference', async (req, res) => {
    try {
        const { reference } = req.params;
        
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${reference}`,
            {
                headers: {
                    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`
                }
            }
        );
        
        res.json(response.data);
    } catch (error) {
        console.error('Payment verification error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to verify payment' });
    }
});

module.exports = router;
