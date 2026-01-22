import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';
import heroBg from '../assets/night_gym_hero.png';
import lightHeroBg from '../assets/hero_bg.png';
import trainer1 from '../assets/trainer1.png';
import trainer2 from '../assets/trainer2.png';

import { useTheme } from '../context/ThemeContext';

const LandingPage = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="landing-page">
            <nav className="navbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div className="nav-logo">Neuro Fitness</div>
                    <button
                        onClick={toggleTheme}
                        style={{
                            backgroundColor: '#007bff',
                            color: 'white',
                            padding: '8px 16px',
                            borderRadius: '20px',
                            fontWeight: 'bold',
                            fontSize: '0.8rem'
                        }}
                    >
                        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                    </button>
                </div>
                <Link to="/login" className="btn btn-primary">Admin Login</Link>
            </nav>

            <header
                className="landing-hero"
                style={{
                    backgroundImage: `url(${theme === 'dark' ? heroBg : lightHeroBg})`
                }}
            >
                <div className="hero-content">
                    <h1 className="hero-title">Forge Your Legend</h1>
                    <p className="hero-subtitle">Professional Training by Sasidharan & Vigneshwaran</p>
                    <Link to="/dashboard" state={{ view: 'profile' }} className="btn btn-primary">Start Transformation</Link>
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
                                A true champion with a proven track record. Sasidharan secured
                                <strong> 5th place in the District Level Bodybuilding Competition</strong>.
                                His journey is proof that dedication sculpts greatness. He specializes in
                                muscle hypertrophy and contest preparation.
                            </p>
                        </div>
                    </div>

                    <div className="trainer-card">
                        <img src={trainer2} alt="Vigneshwaran" className="trainer-image" />
                        <div className="trainer-info">
                            <h3 className="trainer-name">Vigneshwaran</h3>
                            <span className="trainer-role">NUTRITION SPECIALIST COACH</span>
                            <p>
                                Certified fitness professional dedicated to transforming lives.
                                Vigneshwaran brings scientific training methods and nutritional
                                expertise to help you reach your peak performance.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="quotes-section">
                <div className="container">
                    <div className="quote-card">
                        <p className="quote-text">"It ain't about how hard you hit. It's about how hard you can get hit and keep moving forward."</p>
                    </div>
                    <div className="quote-card">
                        <p className="quote-text">"The only bad workout is the one that didn't happen."</p>
                    </div>
                    <div className="quote-card">
                        <p className="quote-text">"Your body can stand almost anything. It’s your mind that you have to convince."</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
