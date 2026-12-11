import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/GroupOrder.css';

const GroupOrder = ({ currentRoom, setCurrentRoom }) => {
    const [isOpen, setIsOpen] = useState(false); 
    const [roomCodeInput, setRoomCodeInput] = useState('');
    const [memberName, setMemberName] = useState('');
    const [loading, setLoading] = useState(false);
    const [address, setAddress] = useState('');
    const [showCheckoutForm, setShowCheckoutForm] = useState(false);

    const user = JSON.parse(localStorage.getItem('user')) || { name: 'Guest', _id: null };

useEffect(() => {
    let interval;
    if (currentRoom && currentRoom.status === 'Active') { 
        interval = setInterval(async () => {
            try {
                const res = await axios.get(`/api/group-orders/room/${currentRoom.roomCode}`);

                if (res.data.status === 'Placed') {
                    setCurrentRoom(null);
                    localStorage.clear();
                    alert("🎉 Group Order has been finalized by the Host!");
                    window.location.reload();
                } else {
                    setCurrentRoom(res.data);
                }
            } catch (err) {
          
                console.log("Waiting for server response...");
            }
        }, 3000); 
    }
    return () => clearInterval(interval);
}, [currentRoom, setCurrentRoom]);

 const handleCreateRoom = async () => {
    setLoading(true);
    try {
        
        const storedUser = localStorage.getItem('user');
        const loggedInUser = storedUser ? JSON.parse(storedUser) : null;

        const hostId = loggedInUser?._id || loggedInUser?.id || "64b0f1a2c9e7b23f4c000001"; 
        const hostName = loggedInUser?.name || "Guest Host";

        console.log("Sending to backend:", { hostId, hostName }); 

        const res = await axios.post('/api/group-orders/create', {
            hostId: hostId,
            hostName: hostName
        });
        
        setCurrentRoom(res.data.room);
        localStorage.setItem('groupRole', 'Host');
        localStorage.setItem('groupMemberName', hostName);
        alert(`Group Room Created Successfully! Code: ${res.data.room.roomCode} 🎉`);
    } catch (err) {
        console.error("Frontend Create Room Error:", err);
        alert(err.response?.data?.message || "Error occurred while creating room.");
    } finally {
        setLoading(false);
    }
};

const handleGroupCheckout = async (e) => {
    e.preventDefault();
    if (!address.trim()) return alert("Please enter delivery address!");

    setLoading(true);
    try {
        const res = await axios.post('/api/group-orders/checkout', {
            roomCode: currentRoom.roomCode,
            address: address,
            paymentMethod: 'Cash on Delivery', 
            userId: user._id || user.id
        });

        alert(res.data.message);
        setCurrentRoom(null); 
        setShowCheckoutForm(false);
        setAddress('');
        localStorage.clear(); 
        window.location.reload(); 
    } catch (err) {
        alert(err.response?.data?.message || "Checkout failed");
    } finally {
        setLoading(false);
    }
};

    const handleJoinRoom = async (e) => {
        e.preventDefault();
        if (!roomCodeInput || !memberName) return alert("Please fill all fields!");
        setLoading(true);
        try {
            const res = await axios.post('/api/group-orders/join', {
                roomCode: roomCodeInput.toUpperCase().trim(),
                memberName: memberName.trim(),
                userId: user._id
            });
            setCurrentRoom(res.data.room);
            localStorage.setItem('groupRole', 'Member');
            localStorage.setItem('groupMemberName', memberName.trim());
        } catch (err) {
            alert(err.response?.data?.message || "Room join failed!");
        } finally {
            setLoading(false);
        }
    };

  const calculateSplitBill = () => {
    if (!currentRoom) return {};
    const split = {};
    

    currentRoom.members.forEach(m => { 
        split[m.name] = 0; 
    });
    
    currentRoom.cartItems.forEach(item => {
        if (split[item.addedBy] !== undefined) {
            split[item.addedBy] += item.price * item.qty;
        } else {
            split[item.addedBy] = item.price * item.qty;
        }
    });
    return split;
};

    const splitBills = calculateSplitBill();
    const totalGroupBill = currentRoom?.cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0) || 0;

    return (
        <div className="group-order-wrapper">
            {/* 1. Main Action Button  */}
            <button className="group-main-toggle-btn" onClick={() => setIsOpen(true)}>
                {currentRoom ? `🟢 Active Room: ${currentRoom.roomCode}` : '👥 Group Order with Friends'}
            </button>

            {/* 2. Overlaid Premium Popup Modal */}
            {isOpen && (
                <div className="group-modal-overlay">
                    <div className="group-modal-card">
                        <button className="close-modal-btn" onClick={() => setIsOpen(false)}>×</button>
                        
                        {!currentRoom ? (
                            /* SETUP VIEW */
                            <div className="group-setup-box">
                                <h2>Group Ordering</h2>
                                <p>Create a room or join your friend's room to split bills live.</p>
                                
                                <button className="create-room-btn" onClick={handleCreateRoom} disabled={loading}>
                                    {loading ? 'Creating...' : '✨ Create New Room Code'}
                                </button>

                                <div className="modal-divider"><span>OR JOIN EXISTING</span></div>

                                <form onSubmit={handleJoinRoom} className="join-room-form">
                                    <input 
                                        type="text" 
                                        placeholder="Room Code (e.g. FEAST-XM92)" 
                                        value={roomCodeInput} 
                                        onChange={(e) => setRoomCodeInput(e.target.value)} 
                                        required 
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="Your Name" 
                                        value={memberName} 
                                        onChange={(e) => setMemberName(e.target.value)} 
                                        required 
                                    />
                                    <button type="submit" className="join-room-btn" disabled={loading}>Join Room 🚀</button>
                                </form>
                            </div>
                        ) : (
                            /* ACTIVE DASHBOARD VIEW */
                            <div className="group-active-room">
                                <div className="room-header">
                                    <h3>Room: <span className="highlight-code">{currentRoom.roomCode}</span></h3>
                                </div>

                                <div className="room-section">
                                    <h4>👥 Members:</h4>
                                    <div className="members-tags">
                                        {currentRoom.members.map((m, i) => (
                                            <span key={i} className="member-tag">👤 {m.name}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="room-section">
                                    <h4>🛒 Live Shared Cart:</h4>
                                    {currentRoom.cartItems.length === 0 ? (
                                        <p className="empty-text">Add items from the menu page! 🍔</p>
                                    ) : (
                                        <div className="shared-cart-list">
                                            {currentRoom.cartItems.map((item, i) => (
                                                <div key={i} className="shared-cart-item">
                                                    <span>{item.name} x{item.qty}</span>
                                                    <span className="added-by-label">{item.addedBy}</span>
                                                    <span>Rs. {item.price * item.qty}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="room-section bill-split-box">
                                    <h4>💰 Bill Split Summary:</h4>
                                    <table className="split-table">
                                        <tbody>
                                            {Object.entries(splitBills).map(([name, amount], i) => (
                                                <tr key={i}>
                                                    <td>{name}</td>
                                                    <td className="share-amount">Rs. {amount}</td>
                                                </tr>
                                            ))}
                                            <tr className="total-row">
                                                <td><strong>Total:</strong></td>
                                                <td><strong>Rs. {totalGroupBill}</strong></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    
                                   {localStorage.getItem('groupRole') === 'Host' && (
    <div className="host-checkout-area" style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed #ddd' }}>
        {!showCheckoutForm ? (
            <button className="place-group-order-btn" onClick={() => setShowCheckoutForm(true)}>
                📦 Place Group Order
            </button>
        ) : (
            <form onSubmit={handleGroupCheckout} style={{ display: 'flex', flexDirection: 'col', gap: '8px' }}>
                <input 
                    type="text" 
                    placeholder="Enter Delivery Address 📍" 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)} 
                    style={{ padding: '10px', width: '90%', borderRadius: '6px', border: '1px solid #ddd' }}
                    required 
                />
                <button type="submit" className="place-group-order-btn" disabled={loading}>
                    {loading ? 'Processing...' : '🚀 Confirm Order Now'}
                </button>
                <button type="button" className="leave-room-btn" onClick={() => setShowCheckoutForm(false)}>Cancel</button>
            </form>
        )}
    </div>
)}
                                    <button className="leave-room-btn" onClick={() => { setCurrentRoom(null); localStorage.clear(); }}>Leave Room 🚪</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default GroupOrder;