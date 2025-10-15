const express = require('express');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Get wallet balance
router.get('/', authenticate, walletController.getBalance);

// Top-up credits
router.post('/topup', authenticate, walletController.topUpCredits);

module.exports = router;
