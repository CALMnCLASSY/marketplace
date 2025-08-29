const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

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

// GET /items - Return all available items
router.get('/', (req, res) => {
    try {
        const items = readJsonFile('items.json');
        const availableItems = items.filter(item => item.status === 'available');
        res.json(availableItems);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch items' });
    }
});

// GET /items/:id - Return specific item
router.get('/:id', (req, res) => {
    try {
        const items = readJsonFile('items.json');
        const item = items.find(item => item.id === req.params.id);
        
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        
        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch item' });
    }
});

// POST /items - Add new item (called by webhook after posting fee payment)
router.post('/', upload.single('image'), (req, res) => {
    try {
        const { title, description, price, sellerName, sellerContact } = req.body;
        
        // Validate required fields
        if (!title || !description || !price || !sellerName || !sellerContact) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const items = readJsonFile('items.json');
        
        const newItem = {
            id: 'item_' + crypto.randomBytes(8).toString('hex'),
            title: title.trim(),
            description: description.trim(),
            price: parseFloat(price),
            imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
            sellerName: sellerName.trim(),
            sellerContact: sellerContact.trim(),
            status: 'available',
            createdAt: new Date().toISOString()
        };

        items.push(newItem);
        
        if (writeJsonFile('items.json', items)) {
            res.status(201).json(newItem);
        } else {
            res.status(500).json({ error: 'Failed to save item' });
        }
    } catch (error) {
        console.error('Error adding item:', error);
        res.status(500).json({ error: 'Failed to add item' });
    }
});

// PUT /items/:id/status - Update item status (e.g., mark as sold)
router.put('/:id/status', (req, res) => {
    try {
        const { status } = req.body;
        const items = readJsonFile('items.json');
        const itemIndex = items.findIndex(item => item.id === req.params.id);
        
        if (itemIndex === -1) {
            return res.status(404).json({ error: 'Item not found' });
        }
        
        items[itemIndex].status = status;
        items[itemIndex].updatedAt = new Date().toISOString();
        
        if (writeJsonFile('items.json', items)) {
            res.json(items[itemIndex]);
        } else {
            res.status(500).json({ error: 'Failed to update item' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to update item status' });
    }
});

module.exports = router;
