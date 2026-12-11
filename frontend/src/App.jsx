import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MyOrders from './pages/MyOrders';
import Home from './pages/Home'; 
import AdminDashboard from './pages/AdminDashboard';
import ChatBot from './components/ChatBot'; 


const ConditionalChatBot = () => {
  const location = useLocation();

 
  const shouldShow = location.pathname === '/home' || location.pathname.startsWith('/admin');

  if (shouldShow) {
    return <ChatBot />;
  }

  return null; 
};

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'sans-serif' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Home />} /> 
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
        
        <ConditionalChatBot />
      </div>
    </Router>
  );
}

export default App;