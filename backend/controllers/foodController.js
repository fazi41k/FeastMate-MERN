const Food = require('../models/Food'); 

const getFoods = async (req, res) => {
    try {
        const foods = await Food.find({}); 
        res.status(200).json(foods);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const addFoodItem = async (req, res) => {
    try {
        const { name, price, description, image, category } = req.body;

        if (!name || !price || !category) {
            return res.status(400).json({ message: 'Name, Price, and Category are required!' });
        }

        const newFood = new Food({ name, price, description, image, category });
        await newFood.save();

        res.status(201).json({ message: 'Food item added successfully! 🍔', food: newFood });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


const deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedFood = await Food.findByIdAndDelete(id);

        if (!deletedFood) {
            return res.status(404).json({ message: 'Food item not found!' });
        }

        res.status(200).json({ message: 'Food item deleted successfully! 🗑️' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
module.exports = { getFoods,addFoodItem, deleteFoodItem };