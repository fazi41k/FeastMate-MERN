const express = require('express');
const { placeOrder, getUserOrders , getAllOrders, updateOrderStatus} = require('../controllers/orderController');
const router = express.Router();

 
router.post('/place', placeOrder);


router.get('/user/:userId', getUserOrders);


router.get('/', getAllOrders); 
router.put('/:id/status', updateOrderStatus); 

module.exports = router;