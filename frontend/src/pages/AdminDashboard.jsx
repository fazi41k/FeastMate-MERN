import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
    
    const [activeTab, setActiveTab] = useState('orders');
    
    // Orders States
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    // Menu States
    const [foodItems, setFoodItems] = useState([]);
    const [menuLoading, setMenuLoading] = useState(true);

    // New Food Form State
    const [newFood, setNewFood] = useState({
        name: '',
        price: '',
        category: 'Burger',
        description: '',
        image: ''
    });

    const navigate = useNavigate();

    // Admin Verification & Initial Data Load
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'admin') {
            alert("Access Denied! Only Admins can access this page.");
            navigate('/login');
        } else {
            fetchALlOrders();
            fetchAllFoodItems();
        }
    }, [navigate]);

    // 1. Get All Orders
    const fetchALlOrders = async () => {
        try {
            const res = await axios.get('/api/orders');
            setOrders(res.data);
            setOrdersLoading(false);
        } catch (error) {
            console.error("Error fetching orders:", error);
            setOrdersLoading(false);
        }
    };

    // 2. Get All Food Items
    const fetchAllFoodItems = async () => {
        try {
            const res = await axios.get('/api/foods');
            setFoodItems(res.data);
            setMenuLoading(false);
        } catch (error) {
            console.error("Error fetching food items:", error);
            setMenuLoading(false);
        }
    };

    // 3. Update Order Status
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await axios.put(`/api/orders/${orderId}/status`, { status: newStatus });
            alert(`Order status updated to: ${newStatus} 🎉`);
            fetchALlOrders();
        } catch (error) {
            alert("Error updating order status!");
        }
    };

    // 4. Handle Add Food Input Change
    const handleFormChange = (e) => {
        setNewFood({ ...newFood, [e.target.name]: e.target.value });
    };

    // 5. Submit New Food Item
    const handleAddFoodSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/foods/add', newFood);
            alert("New Food Item Added! 🍔");
            setNewFood({ name: '', price: '', category: 'Burger', description: '', image: '' }); // Form clear
            fetchAllFoodItems(); // List refresh
        } catch (error) {
            alert("Error to add item!");
        }
    };

    // 6. Delete Food Item
    const handleDeleteFood = async (id) => {
        if (window.confirm("Are you sure you want to delete this item? 🗑️")) {
            try {
                await axios.delete(`/api/foods/${id}`);
                alert("Item delete Successfully!");
                fetchAllFoodItems(); // List refresh
            } catch (error) {
                alert("Item Didn't Delete!");
            }
        }
    };

    // Logout Function
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        alert("Admin Logged Out Successfully!");
        navigate('/login');
    };

    return (
        <div className="admin-container">
            {/* ---- SIDEBAR ---- */}
            <aside className="admin-sidebar">
                <h2>FeastMate Admin 👑</h2>
                <div className="sidebar-menu">
                    <button 
                        className={activeTab === 'orders' ? 'active' : ''} 
                        onClick={() => setActiveTab('orders')}
                    >
                        📦 Orders Management
                    </button>
                    <button 
                        className={activeTab === 'menu' ? 'active' : ''} 
                        onClick={() => setActiveTab('menu')}
                    >
                        🍔 Manage Menu
                    </button>
                </div>
                <button onClick={handleLogout} className="admin-logout-btn">🚪 Logout</button>
            </aside>

            {/* ---- MAIN CONTENT ---- */}
            <main className="admin-content">
                <header className="content-header">
                    <h1>{activeTab === 'orders' ? 'Incoming Orders Control Center' : 'Menu Manager Dashboard'}</h1>
                    <button onClick={() => navigate('/')} className="visit-site-btn">🏠 View Storefront</button>
                </header>

                {/* TAB 1: ORDERS MANAGEMENT */}
                {activeTab === 'orders' && (
                    ordersLoading ? <p>Loading incoming orders...</p> : 
                    orders.length === 0 ? <div className="no-orders">No One Ordered Still 📭</div> : (
                        <div className="orders-table-wrapper">
                            <table className="admin-orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Date & Time</th>
                                        <th>Items Details</th>
                                        <th>Delivery Address</th>
                                        <th>Total Bill</th>
                                        <th>Current Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order._id}>
                                            <td>#{order._id.substring(18, 24).toUpperCase()}</td>
                                            <td>{new Date(order.createdAt).toLocaleDateString()}<br/>
                                                {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </td>
                                            <td>
                                                {order.items.map((item, i) => (
                                                    <div key={i} className="table-item-row">{item.name} <strong>x{item.qty}</strong></div>
                                                ))}
                                            </td>
                                            <td>{order.address}</td>
                                            <td className="table-price">Rs. {order.totalAmount}</td>
                                            <td><span className={`status-pill ${order.status.toLowerCase().replace(/ /g, '-')}`}>{order.status}</span></td>
                                            <td>
                                                <select value={order.status} onChange={(e) => handleStatusChange(order._id, e.target.value)} className="status-select">
                                                    <option value="Pending">Pending ⏳</option>
                                                    <option value="Preparing">Preparing 👨‍🍳</option>
                                                    <option value="Out for Delivery">Out for Delivery 🛵</option>
                                                    <option value="Delivered">Delivered ✅</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}

                {/* TAB 2: MANAGE MENU */}
                {activeTab === 'menu' && (
                    <div className="menu-manager-section">
                        {/* Add New Food Item Form */}
                        <form onSubmit={handleAddFoodSubmit} className="add-food-form">
                            <h3>Add New Food Item ✨</h3>
                            <div className="form-group-row">
                                <input type="text" name="name" placeholder="Food Name (e.g., Zinger Burger)" value={newFood.name} onChange={handleFormChange} required />
                                <input type="number" name="price" placeholder="Price (Rs.)" value={newFood.price} onChange={handleFormChange} required />
                            </div>
                            <div className="form-group-row">
                                <select name="category" value={newFood.category} onChange={handleFormChange}>
                                    <option value="Burger">Burger 🍔</option>
                                    <option value="Pizza">Pizza 🍕</option>
                                    <option value="Drinks">Drinks 🥤</option>
                                    <option value="Sides">Sides 🍟</option>
                                </select>
                                <input type="text" name="image" placeholder="Image URL (https://...)" value={newFood.image} onChange={handleFormChange} />
                            </div>
                            <textarea name="description" placeholder="Short Delicious Description..." value={newFood.description} onChange={handleFormChange} rows="2"></textarea>
                            <button type="submit" className="submit-food-btn">➕ Save To Menu</button>
                        </form>

                        {/* Existing Menu Items Table */}
                        <div className="orders-table-wrapper" style={{ marginTop: '30px' }}>
                            <h3>Current Live Menu 📜</h3>
                            {menuLoading ? <p>Loading menu items...</p> : (
                                <table className="admin-orders-table">
                                    <thead>
                                        <tr>
                                            <th>Image</th>
                                            <th>Name</th>
                                            <th>Category</th>
                                            <th>Price</th>
                                            <th>Description</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {foodItems.map((item) => (
                                            <tr key={item._id}>
                                                <td><img src={item.image || 'https://via.placeholder.com/50'} alt={item.name} style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }} /></td>
                                                <td style={{ fontWeight: 'bold', color: '#2c3e50' }}>{item.name}</td>
                                                <td><span className="category-badge">{item.category}</span></td>
                                                <td className="table-price">Rs. {item.price}</td>
                                                <td style={{ maxWidth: '200px', fontSize: '13px' }}>{item.description || 'No description'}</td>
                                                <td>
                                                    <button onClick={() => handleDeleteFood(item._id)} className="delete-food-btn">🗑️ Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;