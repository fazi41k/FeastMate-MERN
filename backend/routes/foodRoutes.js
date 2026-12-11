const express = require('express');
const { getFoods, addFoodItem, deleteFoodItem } = require('../controllers/foodController');
const router = express.Router();

router.get('/', getFoods);
router.post('/add', addFoodItem);
router.delete('/:id', deleteFoodItem);

module.exports = router;