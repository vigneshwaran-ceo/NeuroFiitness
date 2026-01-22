import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import './Login.css';

const Login = () => {
    const [email, setEmail] = useState(''); // Serves as Username for Login, Email for Register
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');



    const { login, register } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();



    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const result = await login(email, password);
        if (result.success) {
            if (result.data.role === 'admin') {
                navigate('/admin');
            } else {
                setError('Access Denied: Admins only.');
            }
        } else {
            setError(result.error);
        }
    };

    return (
        <div className="login-container">
            <div style={{ position: 'absolute', top: '20px', left: '20px', fontSize: '1.5rem', fontWeight: 'bold', color: theme === 'dark' ? 'white' : 'var(--primary-color)' }}>
                <span style={{ color: theme === 'dark' ? '#64b5f6' : 'var(--primary-color)' }}>NEURO</span> <span style={{ color: theme === 'dark' ? 'white' : '#333' }}>FITNESS</span>
            </div>
            <div className="theme-toggle-wrapper" style={{ position: 'absolute', top: '20px', right: '20px' }}>
                <button
                    onClick={toggleTheme}
                    style={{
                        backgroundColor: theme === 'dark' ? '#333' : '#007bff',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                >
                    {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </button>
            </div>
            <div className="login-card">
                <h2 className="login-title">Admin Portal</h2>
                <p className="login-subtitle">Manage Neuro Fitness</p>

                <form onSubmit={handleSubmit}>
                    {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary auth-btn">
                        Admin Login
                    </button>
                </form>

                <div className="toggle-text">
                    <Link to="/forgot-password" style={{ color: 'var(--primary-color)', fontSize: '0.9rem', cursor: 'pointer' }}>Forgot Password?</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
