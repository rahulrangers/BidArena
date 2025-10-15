const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Register
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

//me
router.get("/me", authenticate, authController.me);

//update
router.put("/update", authenticate, authController.updateProfile);


module.exports = router;
