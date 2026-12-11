const Order = require('../models/Order');


const placeOrder = async (req, res) => {
    try {
        const { userId, items, totalAmount, address, paymentMethod } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const newOrder = await Order.create({
            user: userId,
            items: items.map(item => ({
                food: item._id, 
                name: item.name,
                qty: item.qty,
                price: item.price
            })),
            totalAmount,
            address,     
            paymentMethod
        });

        res.status(201).json({ message: 'Order placed successfully!', order: newOrder });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.params; 

       
        const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const getAllOrders = async (req, res) => {
    try {
       
        const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const updateOrderStatus = async (req, res) => {
    try {
        
        const { id } = req.params; 
        const { status } = req.body; 

        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.status(200).json({ message: 'Order status updated successfully!', order: updatedOrder });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { placeOrder, getUserOrders, getAllOrders, updateOrderStatus };