import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const storedUser = JSON.parse(localStorage.getItem('userInfo'));
            if (storedUser) setUser(storedUser);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post('/api/users/login', { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('userInfo', JSON.stringify(data));
            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            setUser(data);
            return { success: true, data };
        } catch (error) {
            console.error("Login Result Error:", error);
            let errorMessage = error.response?.data?.message || error.message || 'Login failed';
            // Check for 500 which in Vite proxy often means ECONNREFUSED
            if (!error.response || error.response.status === 500) {
                errorMessage = "Server error or unreachable. Please ensure the backend is running.";
            }
            return { success: false, error: errorMessage };
        }
    };



    const register = async (username, email, password) => {
        try {
            const { data } = await axios.post('/api/users/register', { username, email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('userInfo', JSON.stringify(data));
            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            setUser(data);
            return { success: true, data };
        } catch (error) {
            let errorMessage = error.response?.data?.message || 'Registration failed';
            // Check for 500 which in Vite proxy often means ECONNREFUSED
            if (!error.response || error.response.status === 500) {
                errorMessage = "Server error or unreachable. Please ensure the backend is running.";
            }
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
