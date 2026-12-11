const Food = require('../models/Food');
const Order = require('../models/Order');
const GroupOrder = require('../models/GroupOrder');

// URL of the Python Flask microservice running the trained
// TF-IDF + Logistic Regression intent classifier (chatbot_model/app.py)
const ML_SERVICE_URL = process.env.CHATBOT_ML_URL || 'http://localhost:5001';

// Static replies for intents that don't need live database data
const STATIC_RESPONSES = {
    greeting: "Hello! I'm FeastMate's assistant. I can help you with the menu, prices, your order status, and group ordering. What do you need?",
    goodbye: "Goodbye! Enjoy your meal and come back anytime you're hungry.",
    thanks: "You're welcome! Let me know if you need anything else.",
    bot_identity: "I'm the FeastMate assistant. I can help with menu browsing, prices, order tracking, and group order setup.",
    place_order_help: "To place an order: browse the menu on the Home page, add items to your cart, then go to checkout to confirm your address and payment method.",
    group_order_help: "To start a group order: create a room from the Group Order page, share the room code with your friends, and everyone can add items to the shared cart before checkout.",
    group_order_join: "To join a group order, ask the host for their room code and enter it on the Group Order page to add your items to the shared cart.",
    payment_inquiry: "We currently support Cash on Delivery as the payment method for your order.",
    complaint: "I'm sorry to hear that. Please share your order ID and a short description, and our admin team will look into it right away.",
    affirm: "Great, let's continue!",
    deny: "No problem, let me know what you'd like instead.",
    fallback: "Sorry, I didn't quite get that. I can help with the menu, prices, order status, or group ordering — could you rephrase?"
};

async function classifyIntent(message) {
    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
    });

    if (!response.ok) {
        throw new Error(`ML service returned ${response.status}`);
    }

    return response.json(); // { intent, confidence }
}

async function buildMenuReply() {
    const foods = await Food.find({}, 'name price category').limit(10);
    if (!foods.length) return "The menu is currently empty. Please check back soon!";
    const list = foods.map(f => `${f.name} (${f.category}) - Rs.${f.price}`).join('\n');
    return `Here's what we have:\n${list}`;
}

async function buildCategoryReply(message) {
    const categories = ['Burger', 'Pizza', 'Sides', 'Drinks'];
    const lowerMsg = message.toLowerCase();
    const found = categories.find(c => lowerMsg.includes(c.toLowerCase()))
        || (lowerMsg.includes('fries') || lowerMsg.includes('side') ? 'Sides' : null)
        || (lowerMsg.includes('soft drink') || lowerMsg.includes('drink') ? 'Drinks' : null);

    if (!found) return "Which category are you interested in — Burger, Pizza, Sides, or Drinks?";

    const items = await Food.find({ category: found }, 'name price');
    if (!items.length) return `We don't have any ${found} items available right now.`;
    const list = items.map(f => `${f.name} - Rs.${f.price}`).join('\n');
    return `${found} options:\n${list}`;
}

async function buildPriceReply(message) {
    const foods = await Food.find({}, 'name price');
    const lowerMsg = message.toLowerCase();
    const match = foods.find(f => lowerMsg.includes(f.name.toLowerCase()));

    if (match) return `${match.name} costs Rs.${match.price}.`;
    return "Please tell me the item name and I'll check its price for you.";
}

async function buildOrderStatusReply(userId) {
    if (!userId) return "Please log in so I can check your order status.";
    const lastOrder = await Order.findOne({ user: userId }).sort({ createdAt: -1 });
    if (!lastOrder) return "I couldn't find any recent orders for your account.";
    return `Your last order (Rs.${lastOrder.totalAmount}) is currently: ${lastOrder.status}.`;
}

async function buildOrderHistoryReply(userId) {
    if (!userId) return "Please log in so I can show your order history.";
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).limit(5);
    if (!orders.length) return "You don't have any past orders yet.";
    const list = orders.map(o => `Rs.${o.totalAmount} - ${o.status}`).join('\n');
    return `Your recent orders:\n${list}`;
}

const handleChat = async (req, res) => {
    try {
        const { message, userId } = req.body;

        if (!message) {
            return res.status(400).json({ message: 'Message is required!' });
        }

        const { intent, confidence } = await classifyIntent(message);

        let reply;
        switch (intent) {
            case 'menu_inquiry':
                reply = await buildMenuReply();
                break;
            case 'category_inquiry':
                reply = await buildCategoryReply(message);
                break;
            case 'price_inquiry':
                reply = await buildPriceReply(message);
                break;
            case 'order_status':
                reply = await buildOrderStatusReply(userId);
                break;
            case 'order_history':
                reply = await buildOrderHistoryReply(userId);
                break;
            default:
                reply = STATIC_RESPONSES[intent] || STATIC_RESPONSES.fallback;
        }

        res.status(200).json({ reply, intent, confidence });
    } catch (error) {
        console.error("Chatbot Error:", error);
        res.status(500).json({ message: 'AI Assistant temporarily unavailable', error: error.message });
    }
};

module.exports = { handleChat };
