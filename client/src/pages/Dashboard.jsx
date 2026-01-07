import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';
import './LandingPage.css'; // Inherit landing page styles
import heroBg from '../assets/night_gym_hero.png';
import lightHeroBg from '../assets/hero_bg.png';
import trainer1 from '../assets/trainer1.png';
import trainer2 from '../assets/trainer2.png';
import fitnessBg from '../assets/fitness_bg.png';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    // View State: 'hero', 'profile', 'packages'
    const [viewState, setViewState] = useState('hero');
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(false);

    // Profile State
    const [profile, setProfile] = useState({
        name: '',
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
        if (viewState === 'packages') {
            fetchPackages();
        }
    }, [viewState, profile.goal]);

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
                phone: profile.phone
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Move to next step
            setViewState('packages');
        } catch (error) {
            console.error('Failed to save profile', error);
            alert('Failed to save profile. Please try again.');
        }
    };

    const handleSelectPackage = async (pkgId) => {
        if (!confirm('Are you sure you want to select this package? This will send your details to the trainers.')) return;

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/packages/select', {
                packageId: pkgId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Package selected successfully! Your details have been sent to the trainers.');
            // Optionally reset or keep at packages
            setViewState('hero');
        } catch (error) {
            console.error('Failed to select package', error);
            alert('Failed to process selection. ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    // Shared Navbar
    const Navbar = () => {
        const navStyle = {
            position: 'absolute',
            zIndex: 10,
            width: '100%',
            top: 0,
            left: 0,
            background: 'transparent',
            boxShadow: 'none'
        };

        return (
            <nav className="navbar" style={navStyle}>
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
                <div className="nav-user" style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontWeight: 600 }}>Hello, {user?.username}</span>
                    <button onClick={handleLogout} className="btn-logout" style={{ background: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}>Logout</button>
                </div>
            </nav>
        );
    };

    // View: Hero (Landing Page Style)
    if (viewState === 'hero') {
        return (
            <div className={`landing-page ${theme}`}>
                <Navbar />
                <header
                    className="landing-hero"
                    style={{
                        backgroundImage: `url(${theme === 'dark' ? heroBg : lightHeroBg})`
                    }}
                >
                    <div className="hero-content">
                        <h1 className="hero-title">Forge Your Legend</h1>
                        <p className="hero-subtitle">Professional Training by Sasidharan & Vigneshwaran</p>
                        <button onClick={() => setViewState('profile')} className="btn btn-primary">Start Transformation</button>
                    </div>
                </header>

                <section className="trainers-section">
                    <h2 className="section-title">Meet Your Trainers</h2>
                    <div className="trainers-grid">
                        <div className="trainer-card">
                            <img src={trainer1} alt="Sasidharan" className="trainer-image" />
                            <div className="trainer-info">
                                <h3 className="trainer-name">Sasidharan</h3>
                                <span className="trainer-role">Bodybuilding Specialist</span>
                                <p>5th place in District Level Bodybuilding. Specialist in hypertrophy and contest prep.</p>
                            </div>
                        </div>
                        <div className="trainer-card">
                            <img src={trainer2} alt="Vigneshwaran" className="trainer-image" />
                            <div className="trainer-info">
                                <h3 className="trainer-name">Vigneshwaran</h3>
                                <span className="trainer-role">Elite Fitness Coach</span>
                                <p>Scientific training methods and nutritional expertise to help you reach peak performance.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // View: Profile Form
    if (viewState === 'profile') {
        return (
            <div className="dashboard-container" style={{
                backgroundImage: `url(${fitnessBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <Navbar />
                <div className="dashboard-content centered-content" style={{ justifyContent: 'center', flex: 1 }}>
                    <div className="main-panel" style={{
                        maxWidth: '800px',
                        width: '100%',
                        background: theme === 'dark' ? 'rgba(30,30,30,0.9)' : 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '12px',
                        flex: 'none'
                    }}>
                        <div className="profile-section">
                            <h2>Complete Your Profile</h2>
                            <p>Tell us about yourself to get a personalized plan.</p>

                            <form onSubmit={handleSaveProfile} className="profile-form">
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Name</label>
                                    <input type="text" name="name" value={profile.name} onChange={handleProfileChange} required placeholder="Enter your full name" />
                                </div>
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

                                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>Next: Select Package</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // View: Packages
    if (viewState === 'packages') {
        return (
            <div className="dashboard-container" style={{
                backgroundImage: `url(${fitnessBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <Navbar />
                <div className="dashboard-content centered-content" style={{ flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                    <div className="main-panel" style={{
                        width: '100%',
                        maxWidth: '1200px',
                        background: theme === 'dark' ? 'rgba(30,30,30,0.9)' : 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '12px',
                        padding: '20px 20px 5px 20px',
                        flex: 'none'
                    }}>
                        <h2>Select Your Package</h2>
                        <p style={{ marginBottom: '15px' }}>Based on your goal: <strong>{profile.goal === 'weight_loss' ? 'Weight Loss' : 'Weight Gain'}</strong></p>

                        <div className="packages-grid" style={{ width: '100%', maxWidth: '1200px' }}>
                            {packages.length > 0 ? (
                                packages.map((pkg, index) => {
                                    // Feature the middle card (index 1 if 3 items, or the 3-month/quarterly one)
                                    const isFeatured = pkg.duration_months === 3 || index === 1;

                                    return (
                                        <div key={pkg.id} className={`package-card ${isFeatured ? 'featured' : ''}`}>
                                            <h3 className="package-title">{pkg.name.replace('Loss', '').replace('Gain', '').trim()}</h3>

                                            <div className="package-duration-large">{pkg.duration_months === 12 ? 1 : pkg.duration_months}</div>
                                            <div className="package-duration-label">{pkg.duration_months === 12 ? 'YEAR' : (pkg.duration_months === 1 ? 'MONTH' : 'MONTHS')}</div>

                                            {isFeatured && <div className="save-badge">MOST POPULAR</div>}
                                            {pkg.duration_months === 12 && <div className="save-badge">BEST VALUE</div>}

                                            <div className="package-price-section">
                                                <div className="package-price-amount">₹{parseInt(pkg.price).toLocaleString()}</div>
                                                <div className="package-price-sub">total</div>
                                            </div>

                                            <button
                                                className="btn-select-package"
                                                onClick={() => handleSelectPackage(pkg.id)}
                                                disabled={loading}
                                            >
                                                {loading ? 'PROCESSING...' : 'SELECT PLAN'}
                                            </button>
                                        </div>
                                    );
                                })
                            ) : (
                                <p style={{ color: 'white', textAlign: 'center' }}>Loading packages...</p>
                            )}
                        </div>

                        <button onClick={() => setViewState('profile')} style={{ marginTop: '20px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer' }}>Back to Profile</button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default Dashboard;
