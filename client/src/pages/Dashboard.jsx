import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');
    const [packages, setPackages] = useState([]);

    // Placeholder profile state
    const [profile, setProfile] = useState({
        phone: '',
        age: '',
        height: '',
        weight: '',
        goal: 'weight_loss',
        workout_place: 'home',
        experience: ''
    });

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    useEffect(() => {
        if (activeTab === 'packages') {
            fetchPackages();
        }
    }, [activeTab, profile.goal]);

    const fetchPackages = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`http://localhost:5000/api/packages?type=${profile.goal}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPackages(data);
        } catch (error) {
            console.error('Failed to fetch packages', error);
        }
    };

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/applications', {
                ...profile,
                phone: profile.phone // Mapping phone to phone_number in backend logic if needed, but here simple spread
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile saved and application submitted!');
            setActiveTab('packages');
        } catch (error) {
            console.error('Failed to save profile', error);
            alert('Failed to save profile. Please try again.');
        }
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div className="nav-logo">Neuro Fitness</div>
                    <button
                        onClick={toggleTheme}
                        style={{
                            backgroundColor: theme === 'dark' ? '#333' : '#007bff',
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '16px',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {theme === 'light' ? 'Dark' : 'Light'}
                    </button>
                </div>
                <div className="nav-user">
                    <span>Hello, {user?.username}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="sidebar">
                    <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>My Profile</button>
                    <button className={activeTab === 'packages' ? 'active' : ''} onClick={() => setActiveTab('packages')}>Packages</button>
                </div>

                <div className="main-panel">
                    {activeTab === 'profile' && (
                        <div className="profile-section">
                            <h2>Complete Your Profile</h2>
                            <p>Tell us about yourself to get a personalized plan.</p>

                            <form onSubmit={handleSaveProfile} className="profile-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input type="tel" name="phone" value={profile.phone} onChange={handleProfileChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Age</label>
                                        <input type="number" name="age" value={profile.age} onChange={handleProfileChange} required />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Height (cm)</label>
                                        <input type="number" name="height" value={profile.height} onChange={handleProfileChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Weight (kg)</label>
                                        <input type="number" name="weight" value={profile.weight} onChange={handleProfileChange} required />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Fitness Goal</label>
                                    <select name="goal" value={profile.goal} onChange={handleProfileChange}>
                                        <option value="weight_loss">Weight Loss</option>
                                        <option value="weight_gain">Weight Gain</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Workout Preference</label>
                                    <div className="radio-group">
                                        <label><input type="radio" name="workout_place" value="home" checked={profile.workout_place === 'home'} onChange={handleProfileChange} /> Home</label>
                                        <label><input type="radio" name="workout_place" value="gym" checked={profile.workout_place === 'gym'} onChange={handleProfileChange} /> Gym</label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Exercise Experience</label>
                                    <textarea name="experience" value={profile.experience} onChange={handleProfileChange} placeholder="Do you have any prior gym experience? Any injuries?"></textarea>
                                </div>

                                <button type="submit" className="btn btn-primary">Save Profile</button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'packages' && (
                        <div className="packages-section">
                            <h2>Select Your Package</h2>
                            <p>Based on your goal: <strong>{profile.goal === 'weight_loss' ? 'Weight Loss' : 'Weight Gain'}</strong></p>

                            <div className="packages-grid">
                                {packages.length > 0 ? (
                                    packages.map((pkg) => (
                                        <div key={pkg.id} className="package-card">
                                            <h3>{pkg.name}</h3>
                                            <div className="package-price">₹{pkg.price}</div>
                                            <p className="package-duration">{pkg.duration_months} Month{pkg.duration_months > 1 ? 's' : ''}</p>
                                            <p className="package-desc">{pkg.description}</p>
                                            <button className="btn btn-primary">Select Package</button>
                                        </div>
                                    ))
                                ) : (
                                    <p>Loading packages or no packages available for this goal.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
