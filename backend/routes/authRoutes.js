const express = require('express');
const router = express.Router();

// 🚨 FIX: {} (Destructuring) lagana zaroori hai kyunki controller se object export ho raha hai
const { register, login } = require('../controllers/authController');

// Routes definitions
router.post('/register', register);
router.post('/login', login);

module.exports = router;