const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bid.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Place a bid
router.post('/', authenticate, bidController.placeBid);

// Get bids for an auction
router.get('/:auctionId', bidController.getBidsForAuction);

module.exports = router;
