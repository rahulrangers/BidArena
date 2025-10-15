const express = require('express');
const router = express.Router();
const auctionController = require('../controllers/auction.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Create auction (seller only)
router.post('/', authenticate, auctionController.createAuction);

// Get all auctions
router.get('/', auctionController.getAllAuctions);

// Get auction by ID
router.get('/:id', auctionController.getAuctionById);

module.exports = router;
