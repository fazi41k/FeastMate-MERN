const GroupOrder = require('../models/GroupOrder');
const Order = require('../models/Order');

const checkoutGroupOrder = async (req, res) => {
    try {
        const { roomCode, address, paymentMethod, userId } = req.body;

       
        const room = await GroupOrder.findOne({ roomCode, status: 'Active' });
        if (!room) return res.status(404).json({ message: 'Active room not found!' });
        if (room.cartItems.length === 0) return res.status(400).json({ message: 'Cart is empty!' });

      
        const totalAmount = room.cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);

        
        const finalUserId = userId || room.hostId;

        
        const newOrder = new Order({
            user: finalUserId, 
            items: room.cartItems.map(item => ({
                food: item.foodId, 
                name: `${item.name} (For: ${item.addedBy})`, 
                price: item.price,
                qty: item.qty
            })),
            totalAmount: totalAmount,
            address: address,
            paymentMethod: paymentMethod || 'Cash on Delivery',
            status: 'Pending', 
            isGroupOrder: true, 
            roomCode: roomCode
        });

        await newOrder.save();

       
        room.status = 'Placed';
        await room.save();

        res.status(201).json({ message: '🎉 Group Order Placed Successfully!', order: newOrder });
    } catch (error) {
        console.error("DETAILED CHECKOUT ERROR:", error);
        res.status(500).json({ message: 'Server Error during group checkout', error: error.message });
    }
};

const createRoom = async (req, res) => {
    try {
        const { hostId, hostName } = req.body;

        if (!hostId || !hostName) {
            return res.status(400).json({ message: 'Host ID and Host Name are required!' });
        }

   
        const roomCode = 'FEAST-' + Math.random().toString(36).substring(2, 8).toUpperCase();

        const newRoom = new GroupOrder({
            roomCode,
            hostId: hostId,
            members: [{ name: hostName, userId: hostId }]
        });

        await newRoom.save();
        res.status(201).json({ message: 'Group Order Room Created!', room: newRoom });
    } catch (error) {
        console.error("Backend Create Room Error:", error);
        res.status(500).json({ message: 'Server Error creating room', error: error.message });
    }
};


const joinRoom = async (req, res) => {
    try {
        const { roomCode, memberName, userId } = req.body;
        const room = await GroupOrder.findOne({ roomCode, status: 'Active' });

        if (!room) {
            return res.status(404).json({ message: 'Active Room not found or expired!' });
        }

       
        const exists = room.members.find(m => m.name.toLowerCase() === memberName.toLowerCase());
        if (!exists) {
            room.members.push({ name: memberName, userId: userId || null });
            await room.save();
        }

        res.status(200).json({ message: 'Joined Room Successfully!', room });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const addItemToGroupCart = async (req, res) => {
    try {
        const { roomCode, addedBy, foodId, name, price, qty } = req.body;
        const room = await GroupOrder.findOne({ roomCode, status: 'Active' });

        if (!room) return res.status(404).json({ message: 'Room not found!' });

       
        const existingItem = room.cartItems.find(item => item.foodId.toString() === foodId && item.addedBy === addedBy);

        if (existingItem) {
            existingItem.qty += qty;
        } else {
            room.cartItems.push({ addedBy, foodId, name, price, qty });
        }

        await room.save();
        res.status(200).json({ message: 'Item added to group cart!', room });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const getRoomDetails = async (req, res) => {
    try {
        const { roomCode } = req.params;
        const room = await GroupOrder.findOne({ roomCode });
        if (!room) return res.status(404).json({ message: 'Room not found!' });
        res.status(200).json(room);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { createRoom, joinRoom, addItemToGroupCart, getRoomDetails, checkoutGroupOrder };