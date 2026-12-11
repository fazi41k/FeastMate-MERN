const express = require('express');
const { createRoom, joinRoom, addItemToGroupCart, getRoomDetails } = require('../controllers/groupOrderController');
const router = express.Router();
const { checkoutGroupOrder } = require('../controllers/groupOrderController');

router.post('/create', createRoom);
router.post('/join', joinRoom);
router.post('/add-item', addItemToGroupCart);
router.get('/room/:roomCode', getRoomDetails);
router.post('/checkout', checkoutGroupOrder); // Naya route

module.exports = router;