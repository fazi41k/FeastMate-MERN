import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import FoodCard from '../components/FoodCard';
import '../styles/Home.css'; 
import GroupOrder from '../components/GroupOrder';

const Home = () => {
    const navigate = useNavigate();
    const [currentRoom, setCurrentRoom] = useState(null);
    const [foods, setFoods] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [cart, setCart] = useState([]);

    
    const [showModal, setShowModal] = useState(false);
    const [address, setAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchFoods = async () => {
            try {
                const res = await axios.get('/api/foods');
                setFoods(res.data); 
                setLoading(false);
            } catch (error) {
                console.error("Error fetching foods from MongoDB:", error);
                setLoading(false);
            }
        };
        fetchFoods();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

   
    const addToCart = async (foodItem) => {
        const activeGroupRoom = currentRoom; 

        if (activeGroupRoom) {
            // ---- GROUP ORDER FLOW ----
            try {
                const memberName = localStorage.getItem('groupMemberName') || "Someone";
                
                const res = await axios.post('/api/group-orders/add-item', {
                    roomCode: activeGroupRoom.roomCode,
                    addedBy: memberName,
                    foodId: foodItem._id,
                    name: foodItem.name,
                    price: foodItem.price,
                    qty: 1 
                });

                setCurrentRoom(res.data.room);
                alert(`${foodItem.name} added to your Group Room Cart! 🛒`);
            } catch (err) {
                console.error("Group item add error:", err);
                alert("Group cart update failed.");
            }
        } else {
            // ---- NORMAL PERSONAL CART FLOW ----
            const exist = cart.find((item) => item._id === foodItem._id);
            if (exist) {
                setCart(cart.map((item) => item._id === foodItem._id ? { ...exist, qty: exist.qty + 1 } : item));
            } else {
                setCart([...cart, { ...foodItem, qty: 1 }]);
            }
        }
    };

    const removeFromCart = (product) => {
        const exist = cart.find((item) => item._id === product._id);
        if (!exist) return;
        if (exist.qty === 1) {
            setCart(cart.filter((item) => item._id !== product._id));
        } else {
            setCart(cart.map((item) => item._id === product._id ? { ...exist, qty: exist.qty - 1 } : item));
        }
    };

    const handlePlaceOrder = async () => {
        if (!address.trim()) {
            alert("Please enter your delivery address!");
            return;
        }

        try {
            const orderData = {
                userId: user?.id || user?._id,      
                items: cart,          
                totalAmount: totalBill,
                address: address,            
                paymentMethod: paymentMethod 
            };

            const res = await axios.post('/api/orders/place', orderData);
            alert(`🎉 ${res.data.message}`);
            
            setCart([]); 
            setAddress('');
            setShowModal(false); 
        } catch (error) {
            console.error("Error placing order:", error);
            alert(error.response?.data?.message || "Order place failed.");
        }
    };

    const totalBill = cart.reduce((total, item) => total + item.price * item.qty, 0);
    const totalItems = cart.reduce((total, item) => total + item.qty, 0);

    const categories = ['All', 'Burger', 'Pizza', 'Sides', 'Drinks'];

    const filteredFoods = selectedCategory === 'All' 
        ? foods 
        : foods.filter(food => food.category === selectedCategory);

    return (
        <div className="home-container">
            {/* Header Section */}
            <header className="main-header">
                <h1 className="brand-logo">FeastMate 🍔</h1>
                <div className="header-right">
                    <span className="cart-summary">🛒 {totalItems} Items</span>
                    <span className="welcome-msg">Welcome, {user ? user.name : 'Guest'}!</span>
                    
                    <button onClick={() => navigate('/my-orders')} className="nav-btn-orders">
                        My Orders 📜
                    </button>
                    <GroupOrder currentRoom={currentRoom} setCurrentRoom={setCurrentRoom} />
                    
                    <button onClick={handleLogout} className="nav-btn-logout">
                        Logout
                    </button>
                </div>
            </header>

            {/* Main Layout */}
            <div className="main-layout">
                
                {/* Left Side: Menu */}
                <div className="menu-section">
                    <h2>Explore Our Delicious Menu 🍕</h2>
                    
                    <div className="categories-container">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className="category-btn"
                                style={{
                                    background: selectedCategory === cat ? '#ff4757' : 'white',
                                    color: selectedCategory === cat ? 'white' : '#ff4757',
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    
                    {loading ? (
                        <p>Loading yummy food for you...</p>
                    ) : (
                        <div className="food-grid">
                            {filteredFoods.length === 0 ? (
                                <p style={{ color: '#666' }}>No items found in this category.</p>
                            ) : (
                                filteredFoods.map((food) => (
                                    <FoodCard key={food._id} food={food} onAddToCart={addToCart} />
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* Right Side: Cart Section */}
                <div className="cart-sidebar">
                    <h3>Your Order 🛒</h3>
                    {cart.length === 0 ? (
                        <p style={{ color: '#666', fontSize: '14px' }}>Cart is empty. Add new items! 😋</p>
                    ) : (
                        <div>
                            {cart.map((item) => (
                                <div key={item._id} className="cart-item">
                                    <div className="cart-item-info">
                                        <h4>{item.name}</h4>
                                        <small>Rs. {item.price} x {item.qty}</small>
                                    </div>
                                    <div className="cart-controls">
                                        <button onClick={() => removeFromCart(item)} className="btn-minus">-</button>
                                        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{item.qty}</span>
                                        <button onClick={() => addToCart(item)} className="btn-plus">+</button>
                                    </div>
                                </div>
                            ))}
                            <hr style={{ border: '0', borderTop: '1px solid #eee', margin: '20px 0' }} />
                            <div className="cart-total-box">
                                <span>Grand Total:</span>
                                <span style={{ color: '#ff4757' }}>Rs. {totalBill}</span>
                            </div>
                            
                            <button onClick={() => setShowModal(true)} className="place-order-btn">
                                Proceed to Checkout 💳
                            </button>
                        </div>
                    )}
                </div>

            </div>

            {/* ------ CUSTOM CHECKOUT MODAL POPUP ------ */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Checkout details 💳</h3>
                        <p style={{ color: '#7f8c8d', fontSize: '14px' }}>Your Total Bill <strong>Rs. {totalBill}</strong>. Add Delivery Details:</p>
                        
                        <div className="modal-form-group">
                            <label>Delivery Address 📍</label>
                            <textarea 
                                rows="3" 
                                placeholder="Your complete address..."
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                required
                            />
                        </div>

                        <div className="modal-form-group">
                            <label>Payment Method 💵</label>
                            <select 
                                value={paymentMethod} 
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                                <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                                <option value="Card Payment">Credit / Debit Card</option>
                            </select>
                        </div>

                        <div className="modal-actions">
                            <button onClick={() => setShowModal(false)} className="btn-cancel">Cancel</button>
                            <button onClick={handlePlaceOrder} className="btn-confirm">Confirm & Pay</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Home;