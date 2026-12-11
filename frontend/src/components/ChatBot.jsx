import React, { useState } from 'react';
import axios from 'axios';
import '../styles/ChatBot.css';

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! Welcome to FeastMate! 🍔🍕", isBot: true }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        setMessages(prev => [...prev, { text: userMessage, isBot: false }]);
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post('/api/chat/message', { message: userMessage });
            setMessages(prev => [...prev, { text: res.data.reply, isBot: true }]);
        } catch (error) {
            setMessages(prev => [...prev, { text: "Please try again!", isBot: true }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-wrapper">
            {/* Floating Chat Button */}
            <button className="chatbot-toggle-btn" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? '❌' : ' AI Assistant'}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <h3>ChatBot</h3>
                        <p>Live Menu Expert</p>
                    </div>
                    <div className="chatbot-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-bubble ${msg.isBot ? 'bot' : 'user'}`}>
                                {msg.text}
                            </div>
                        ))}
                        {loading && <div className="chat-bubble bot typing">Thinking... 🤔</div>}
                    </div>
                    <form onSubmit={handleSendMessage} className="chatbot-input-form">
                        <input 
                            type="text" 
                            placeholder="Type a message (e.g., Spicy pizza)..." 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading}>Send</button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ChatBot;