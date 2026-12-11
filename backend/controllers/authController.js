const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. REGISTER USER
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation: Check karein ke saari fields aayi hain
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please enter all fields (Name, Email, Password)' });
        }

        // Check karein ke user pehle se register toh nahi hai
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this email!' });
        }

        // Password ko secure (hash) karna
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Naya User database mein save karna
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: 'user' // Default role direct code se bhi specify kar diya
        });

        await newUser.save();

        res.status(201).json({ message: 'User registered successfully! 🎉' });

    } catch (error) {
        // 🚨 CRITICAL LOG: Agar abhi bhi error aaye, toh terminal par yeh poora error dikhaye ga
        console.error("❌ DETAILED REGISTRATION ERROR:", error);
        res.status(500).json({ message: 'Server Error during registration', error: error.message });
    }
};

// 2. LOGIN USER
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please enter both email and password' });
        }

        // User ko database mein dhoondna ka rasta
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials (User not found)' });
        }

        // Password matching check
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials (Wrong password)' });
        }

        // JWT Token banana authentication security ke liye
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET || 'supersecretkey123',
            { expiresIn: '1d' }
        );

        // Response mein token aur user details (including role) bhejna
        res.status(200).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("❌ DETAILED LOGIN ERROR:", error);
        res.status(500).json({ message: 'Server Error during login', error: error.message });
    }
};

module.exports = { register, login };