CREATE DATABASE IF NOT EXISTS neuro_fitness;
USE neuro_fitness;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    role ENUM('user', 'admin') DEFAULT 'user',
    google_id VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expiry BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS packages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    duration_months INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    type ENUM('weight_loss', 'weight_gain', 'general') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    age INT,
    height DECIMAL(5, 2),
    weight DECIMAL(5, 2),
    goal ENUM('weight_loss', 'weight_gain', 'muscle_gain', 'cutting'),
    workout_place ENUM('home', 'gym'),
    exercise_experience TEXT,
    phone_number VARCHAR(20),
    photo_url VARCHAR(255),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert default packages
INSERT IGNORE INTO packages (name, duration_months, price, description, type) VALUES 
('Monthly Loss', 1, 1000.00, 'Intensive weight loss program for 1 month.', 'weight_loss'),
('3 Months Loss', 3, 2500.00, 'Comprehensive weight loss program for 3 months.', 'weight_loss'),
('Yearly Loss', 12, 9000.00, 'Full year weight loss transformation.', 'weight_loss'),
('Monthly Gain', 1, 1000.00, 'Muscle building program for 1 month.', 'weight_gain'),
('3 Months Gain', 3, 2500.00, 'Bulking program for 3 months.', 'weight_gain'),
('Yearly Gain', 12, 9000.00, 'Full year muscle building transformation.', 'weight_gain');
