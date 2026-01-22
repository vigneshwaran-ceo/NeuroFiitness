import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, useLocation } from 'react-router-dom';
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

    const location = useLocation();
    // View State: 'hero', 'profile', 'packages'
    // Check if we navigated here with a specific view request (e.g., from Landing Page)
    const [viewState, setViewState] = useState(location.state?.view || 'hero');
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [applicationId, setApplicationId] = useState(null);

    // Profile State
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        age: '',
        height: '',
        weight: '',
        goal: '',
        daily_activity: '',
        workout_place: '',
        diet_type: '',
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
            let type = profile.goal;
            if (type === 'muscle_gain') type = 'weight_gain';
            if (type === 'cutting') type = 'weight_loss';

            const { data } = await axios.get(`http://localhost:5000/api/packages?type=${type}`);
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
            // Guest submission - no token needed
            const response = await axios.post('http://localhost:5000/api/applications', {
                ...profile,
                phone: profile.phone
            });

            // Save application ID for next step
            if (response.data.applicationId) {
                setApplicationId(response.data.applicationId);
                // Move to next step
                setViewState('packages');
            } else {
                // Fallback if backend doesn't return ID (shouldn't happen with new backend code)
                console.error("No application ID returned");
                alert("Something went wrong. Please try again.");
            }
        } catch (error) {
            console.error('Failed to save profile', error);
            alert('Failed to save profile. Please try again.');
        }
    };

    const handleSelectPackage = async (pkgId) => {
        if (!confirm('Are you sure you want to select this package? This will send your details to the trainers.')) return;

        setLoading(true);
        try {
            // Guest selection - no token needed
            await axios.post('http://localhost:5000/api/packages/select', {
                packageId: pkgId,
                applicationId: applicationId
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

        if (viewState === 'profile' || viewState === 'packages') {
            return (
                <nav className="navbar" style={{ ...navStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px' }}>
                    <div
                        onClick={() => setViewState('hero')}
                        style={{
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            color: 'white',
                            fontWeight: '600',
                            fontSize: '0.9rem',
                            letterSpacing: '1px',
                            textTransform: 'uppercase'
                        }}
                    >
                        <span style={{ fontSize: '1.2rem' }}>&larr;</span> BACK TO HOME
                    </div>
                    <div className="nav-logo" style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold', marginLeft: 'auto' }}>NEURO FITNESS</div>
                </nav>
            );
        }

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
                    {user ? (
                        <>
                            <span style={{ fontWeight: 600 }}>Hello, {user.username}</span>
                            <button onClick={handleLogout} className="btn-logout" style={{ background: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}>Logout</button>
                        </>
                    ) : (
                        <span style={{ fontWeight: 600, fontSize: '0.9rem', opacity: 0.8 }}>Start Your Journey</span>
                    )}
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
                                <span className="trainer-role">ELITE FITNESS COACH</span>
                                <p>
                                    The more you sweat in peace,The less you bleed in war.
                                </p>
                                <p style={{ marginTop: '10px' }}><strong>Contact:</strong> 9025148108</p>
                            </div>
                        </div>
                        <div className="trainer-card">
                            <img src={trainer2} alt="Vigneshwaran" className="trainer-image" />
                            <div className="trainer-info">
                                <h3 className="trainer-name">Vigneshwaran</h3>
                                <span className="trainer-role">NUTRITION SPECIALIST COACH</span>
                                <p>
                                    There is No tomorrow.
                                </p>
                                <p style={{ marginTop: '10px' }}><strong>Contact:</strong> 9025732753</p>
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
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Email</label>
                                    <input type="email" name="email" value={profile.email} onChange={handleProfileChange} required placeholder="Enter your email address" />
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
                                        <option value="" disabled>Select your goal</option>
                                        <option value="weight_loss">Weight Loss</option>
                                        <option value="weight_gain">Weight Gain</option>
                                        <option value="muscle_gain">Muscle Gain</option>
                                        <option value="cutting">Cutting</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Physical Activity</label>
                                    <select name="daily_activity" value={profile.daily_activity} onChange={handleProfileChange} required>
                                        <option value="" disabled>Select your activity level</option>
                                        <option value="Less active">Less active</option>
                                        <option value="Mild active">Mild active</option>
                                        <option value="More active">More active</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Workout Preference</label>
                                    <div className="radio-group">
                                        <label><input type="radio" name="workout_place" value="home" checked={profile.workout_place === 'home'} onChange={handleProfileChange} required /> Home</label>
                                        <label><input type="radio" name="workout_place" value="gym" checked={profile.workout_place === 'gym'} onChange={handleProfileChange} required /> Gym</label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Diet Type</label>
                                    <div className="radio-group">
                                        <label><input type="radio" name="diet_type" value="home" checked={profile.diet_type === 'home'} onChange={handleProfileChange} required /> Home</label>
                                        <label><input type="radio" name="diet_type" value="hostel" checked={profile.diet_type === 'hostel'} onChange={handleProfileChange} required /> Hostel</label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Exercise Experience</label>
                                    <select name="experience" value={profile.experience} onChange={handleProfileChange} required>
                                        <option value="" disabled>Select your experience level</option>
                                        <option value="No knowledge">No knowledge</option>
                                        <option value="Beginner">Beginner</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Pro">Pro</option>
                                    </select>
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
                        <p style={{ marginBottom: '15px' }}>Based on your goal: <strong>{profile.goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</strong></p>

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
