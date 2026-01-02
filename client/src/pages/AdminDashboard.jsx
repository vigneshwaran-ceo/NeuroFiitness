import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './AdminProfile.css'; // LinkedIn style

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState({
        phone: '',
        specializations: '',
        bio: ''
    });

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    return (
        <div className="admin-container">
            <nav className="admin-nav">
                <div className="nav-logo">
                    <span style={{ background: '#de2816', color: 'white', padding: '0 4px', borderRadius: '4px', marginRight: '4px' }}>NF</span>
                    Neuro Fitness
                </div>
                <button onClick={logout} className="btn-logout" style={{ border: 'none', background: 'transparent', color: '#666', fontWeight: '600', cursor: 'pointer' }}>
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
                        <div className="profile-headline">Elite Fitness Trainer at Neuro Fitness</div>

                        <div className="divider"></div>

                        <div style={{ fontSize: '12px', textAlign: 'left', padding: '12px', fontWeight: '600', color: '#666' }}>
                            <span>My Items</span>
                        </div>
                    </div>
                </div>

                {/* Main Content - Editor */}
                <div className="main-feed">
                    <div style={{ borderBottom: '1px solid #ebebeb', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
                        <button
                            style={{ background: activeTab === 'profile' ? '#057642' : 'transparent', color: activeTab === 'profile' ? 'white' : '#666', border: 'none', padding: '8px 16px', borderRadius: '24px', fontWeight: '600', cursor: 'pointer', border: activeTab !== 'profile' ? '1px solid #666' : 'none' }}
                            onClick={() => setActiveTab('profile')}
                        >
                            Edit Profile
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
                            <form className="profile-form">
                                <div className="form-group">
                                    <label>Headline</label>
                                    <input type="text" name="headline" value={profile.specializations} onChange={handleProfileChange} placeholder="Ex: Fitness Trainer | Transformation Specialist" />
                                </div>

                                <div className="form-group">
                                    <label>Current Position</label>
                                    <input type="text" value="Neuro Fitness" disabled style={{ background: '#f3f2ef' }} />
                                </div>

                                <div className="form-group">
                                    <label>Contact Info</label>
                                    <input type="tel" name="phone" value={profile.phone} onChange={handleProfileChange} placeholder="Phone number" />
                                </div>

                                <div className="form-group">
                                    <label>About</label>
                                    <textarea name="bio" value={profile.bio} onChange={handleProfileChange} rows="5" placeholder="Share a summary of your expertise..."></textarea>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" className="btn btn-primary" style={{ borderRadius: '24px', padding: '8px 24px', fontWeight: '600' }}>Save</button>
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
