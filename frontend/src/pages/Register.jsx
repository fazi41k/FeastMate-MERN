import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Auth.css'; 

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/auth/register', formData);
            alert(res.data.message + "  Please Login.");
            navigate('/login');
        } catch (error) {
            alert(error.response?.data?.message || "Registration Failed");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Join FeastMate 🍕</h2>
                <p>Create an account to start exploring delicious food.</p>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input 
                            type="text" 
                            name="name" 
                            placeholder="Enter your name" 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            placeholder="Enter your email" 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Password</label>
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="Create a strong password" 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="auth-btn">Register 🔒</button>
                </form>
                
                <div className="auth-footer">
                    Already have an account? <span className="auth-link" onClick={() => navigate('/login')}>Login here</span>
                </div>
            </div>
        </div>
    );
};

export default Register;