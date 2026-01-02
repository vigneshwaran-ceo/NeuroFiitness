import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState(''); // Serves as Username for Login, Email for Register
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    // UI State
    const [isLogin, setIsLogin] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    const { login, register, googleLogin } = useAuth();
    const navigate = useNavigate();

    // Google Login Hook
    const handleGoogleClick = useGoogleLogin({
        onSuccess: async (response) => {
            const result = await googleLogin(response.access_token);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setError(result.error);
            }
        },
        onError: () => setError('Google Login Failed'),
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (isLogin) {
            const result = await login(email, password);
            if (result.success) {
                if (result.data.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/dashboard');
                }
            } else {
                setError(result.error);
            }
        } else {
            // Registration logic
            const result = await register(name, email, password);
            if (result.success) {
                navigate('/dashboard');
            } else {
                setError(result.error);
            }
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h2 className="login-title">
                    {isAdmin ? 'Admin Portal' : (isLogin ? 'Welcome Back' : 'Join the Movement')}
                </h2>
                <p className="login-subtitle">
                    {isAdmin ? 'Manage Neuro Fitness' : (isLogin ? 'Login to access your dashboard' : 'Start your fitness journey today')}
                </p>

                <form onSubmit={handleSubmit}>
                    {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
                    {!isLogin && !isAdmin && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>{isLogin ? 'Username / Email' : 'Email Address'}</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder={isLogin ? "Enter your username" : "Enter your email"}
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
                        {isLogin ? (isAdmin ? 'Admin Login' : 'Login') : 'Create Account'}
                    </button>

                    <button type="button" className="btn google-btn auth-btn" onClick={() => handleGoogleClick()}>
                        <span role="img" aria-label="google">G</span> Continue with Google
                    </button>
                </form>

                <div className="toggle-text">
                    <Link to="/forgot-password" style={{ color: 'var(--primary-color)', fontSize: '0.9rem', cursor: 'pointer' }}>Forgot Password?</Link>
                </div>

                {!isAdmin && (
                    <div className="toggle-text">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <span className="toggle-link" onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Sign Up' : 'Login'}
                        </span>
                    </div>
                )}

                {!isAdmin ? (
                    <span className="admin-toggle" onClick={() => { setIsAdmin(true); setIsLogin(true); }}>
                        are you an admin? login here
                    </span>
                ) : (
                    <span className="admin-toggle" onClick={() => setIsAdmin(false)}>
                        Go back to User Login
                    </span>
                )}
            </div>
        </div>
    );
};

export default Login;
