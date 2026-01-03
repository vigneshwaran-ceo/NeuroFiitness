import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import './AdminProfile.css'; // LinkedIn style

import lightHeroBg from '../assets/admin_hero_light.png';
import heroBg from '../assets/admin_hero_dark.png';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');

    // ... existing state ...

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const [profile, setProfile] = useState({
        headline: '',
        phone: '',
        bio: ''
    });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (user) {
            let defaultHeadline = '';
            let defaultPhone = '';
            let defaultBio = '';

            // Set defaults based on username if fields are empty
            if (user.username === 'VIGNESHWARAN.2') {
                defaultHeadline = 'Nutritional Expert';
                defaultPhone = '9025732753';
                defaultBio = 'There is No tomorrow Today is everything';
            } else if (user.username === 'SASIDHARAN.1' || user.username === 'Sasidharan') { // Handling potential variation
                defaultHeadline = 'Workout Specialist';
                defaultPhone = '9025148108';
                defaultBio = 'The More You Sweat in Peace, The Less You Bleed in War';
            }

            setProfile({
                headline: user.headline || defaultHeadline,
                phone: user.phone || defaultPhone,
                bio: user.bio || defaultBio
            });
        }
    }, [user]);

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(profile)
            });
            const data = await res.json();
            if (res.ok) {
                // Update local storage and reload/notify
                localStorage.setItem('userInfo', JSON.stringify(data));
                setIsEditing(false);
                // window.location.reload(); // No need to reload if state updates properly, but to be safe and simple we can keep it or rely on setProfile update?
                // Actually with backend sync, we might just stay on page.
                // Let's reload to be consistent with previous logic or just update state?
                // The 'profile' state is already updated by the user input.
                // But let's keep the alert.
                alert('Profile saved successfully!');
            } else {
                alert('Failed to save profile: ' + data.message);
            }
        } catch (error) {
            console.error(error);
            alert('Error saving profile');
        }
    };

    return (
        <div
            className="admin-container"
            style={{
                backgroundImage: `url(${theme === 'dark' ? heroBg : lightHeroBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                transition: 'background-image 0.3s ease-in-out'
            }}
        >
            <nav className="admin-nav">
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div className="nav-logo">
                        <span style={{ background: '#de2816', color: 'white', padding: '0 4px', borderRadius: '4px', marginRight: '4px' }}>NF</span>
                        Neuro Fitness
                    </div>
                    <button
                        onClick={toggleTheme}
                        style={{
                            backgroundColor: theme === 'dark' ? '#333' : '#0a66c2',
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
                <button onClick={handleLogout} className="btn-logout" style={{ border: 'none', background: 'transparent', color: '#666', fontWeight: '600', cursor: 'pointer' }}>
                    Sign Out
                </button>
            </nav>

            <div className="admin-layout">
                {/* Left Sidebar - Profile Summary */}
                <div className="sidebar-column">
                    <div className="profile-card">
                        <div className="card-background" style={{ backgroundImage: 'url(/path/to/bg.jpg)', backgroundColor: '#a0b4b7' }}></div>
                        <div className="profile-pic-wrapper">
                            <div className="profile-pic" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: 'white', background: '#8e44ad' }}>
                                {user?.username?.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <div className="profile-name">{user?.username}</div>
                        <div className="profile-headline">{profile.headline || 'Fitness Trainer'}</div>

                        <div className="divider"></div>

                        {/* My Items REMOVED */}
                    </div>
                </div>

                {/* Main Content - Editor */}
                <div className="main-feed">
                    <div style={{ borderBottom: '1px solid #ebebeb', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
                        <button
                            style={{ background: activeTab === 'profile' ? '#057642' : 'transparent', color: activeTab === 'profile' ? 'white' : '#666', border: 'none', padding: '8px 16px', borderRadius: '24px', fontWeight: '600', cursor: 'pointer', border: activeTab !== 'profile' ? '1px solid #666' : 'none' }}
                            onClick={() => { setActiveTab('profile'); setIsEditing(true); }}
                        >
                            Edit My Profile
                        </button>
                        <button
                            style={{ background: activeTab === 'packages' ? '#057642' : 'transparent', color: activeTab === 'packages' ? 'white' : '#666', border: 'none', padding: '8px 16px', borderRadius: '24px', fontWeight: '600', cursor: 'pointer', border: activeTab !== 'packages' ? '1px solid #666' : 'none', marginLeft: '8px' }}
                            onClick={() => setActiveTab('packages')}
                        >
                            Manage Packages
                        </button>
                    </div>

                    {activeTab === 'profile' && (
                        <div className="profile-section">
                            <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Edit Intro</h2>
                            <form className="profile-form" onSubmit={handleSave}>
                                <div className="form-group">
                                    <label>Headline</label>
                                    <input
                                        type="text"
                                        name="headline"
                                        value={profile.headline}
                                        onChange={handleProfileChange}
                                        placeholder="Ex: Fitness Trainer | Transformation Specialist"
                                        disabled={!isEditing}
                                    />
                                </div>

                                {/* Current Position REMOVED */}

                                <div className="form-group">
                                    <label>Contact Info</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={profile.phone}
                                        onChange={handleProfileChange}
                                        placeholder="Phone number"
                                        disabled={!isEditing}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>About</label>
                                    <textarea
                                        name="bio"
                                        value={profile.bio}
                                        onChange={handleProfileChange}
                                        rows="5"
                                        placeholder="Share a summary of your expertise..."
                                        disabled={!isEditing}
                                    ></textarea>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {isEditing && (
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            style={{ borderRadius: '24px', padding: '8px 24px', fontWeight: '600' }}
                                        >
                                            Save
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'packages' && <div>Packages Management UI (Placeholder)</div>}
                </div>

                {/* Right Sidebar - Suggestions REMOVED */}
                <div className="sidebar-column">

                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
