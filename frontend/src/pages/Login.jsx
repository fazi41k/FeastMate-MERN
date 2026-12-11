import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Auth.css'; 

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/auth/login', formData);
            
            
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            
            alert("Login Successful!");

           
            if (res.data.user.role === 'admin') {
                navigate('/admin'); 
            } else {
                navigate('/home'); 
            }

        } catch (error) {
            alert(error.response?.data?.message || "Login Failed");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Welcome Back! </h2>
                <p>Login to your FeastMate account.</p>
                
                <form onSubmit={handleSubmit}>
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
                            placeholder="Enter your password" 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="auth-btn">Login </button>
                </form>
                
                <div className="auth-footer">
                    Don't have an account? <span className="auth-link" onClick={() => navigate('/register')}>Register here</span>
                </div>
            </div>
        </div>
    );
};

export default Login;