import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/MyOrders.css'; 

const MyOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (!user || !user.id) {
            navigate('/login');
            return;
        }

        const fetchUserOrders = async () => {
            try {
                const res = await axios.get(`/api/orders/user/${user.id}`);
                setOrders(res.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching orders:", error);
                setLoading(false);
            }
        };

        fetchUserOrders();
    }, []);

    const getStatusColor = (status) => {
        if (status === 'Pending') return '#f1c40f'; 
        if (status === 'Preparing') return '#3498db'; 
        if (status === 'Out for Delivery') return '#e67e22'; 
        if (status === 'Delivered') return '#2ecc71'; 
        return '#333';
    };

    return (
        <div className="orders-container">
            <header className="orders-header">
                <h1 style={{ color: '#ff4757', margin: 0, cursor: 'pointer', fontWeight: '800' }} onClick={() => navigate('/home')}>FeastMate 🍔</h1>
                <button onClick={() => navigate('/home')} className="nav-btn-orders">
                    Back to Menu 🍕
                </button>
            </header>

            <h2 style={{ color: '#2c3e50', marginBottom: '25px' }}>Your Order History 📜</h2>

            {loading ? (
                <p>Loading your history...</p>
            ) : orders.length === 0 ? (
                <p style={{ color: '#666' }}>Place some orders! 😋</p>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order._id} className="order-card">
                            <div className="order-card-header">
                                <span className="order-id">ID: {order._id}</span>
                                <span className="order-status-badge" style={{ backgroundColor: getStatusColor(order.status) }}>
                                    {order.status}
                                </span>
                            </div>
                            
                            <div className="order-items-list">
                                {order.items.map((item, index) => (
                                    <div key={index} className="order-item-row">
                                        <span>{item.name} <strong style={{ color: '#2c3e50' }}>(x{item.qty})</strong></span>
                                        <span style={{ fontWeight: '600' }}>Rs. {item.price * item.qty}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="order-card-footer">
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="order-date">Ordered on: {new Date(order.createdAt).toLocaleString()}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span className="order-total-label">Total Amount:</span>
                                    <div className="order-total-price">Rs. {order.totalAmount}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;