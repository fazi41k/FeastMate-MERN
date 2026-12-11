import React from 'react';
import '../styles/FoodCard.css'; 

const FoodCard = ({ food, onAddToCart }) => {
    return (
        <div className="food-card">
            <div className="food-image-container">
                <img src={food.image} alt={food.name} className="food-image" />
            </div>
            <div className="food-info">
                <div>
                    <h3 className="food-name">{food.name}</h3>
                    <p className="food-desc">{food.description}</p>
                </div>
                <div className="food-footer">
                    <span className="food-price">Rs. {food.price}</span>
                    <button className="add-to-cart-btn" onClick={() => onAddToCart(food)}>
                        Add to Cart 🛒
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FoodCard;