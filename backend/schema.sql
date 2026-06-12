-- PhishGuard AI - MySQL Database Schema
-- Use this schema file to import tables into your MySQL database server.

CREATE DATABASE IF NOT EXISTS phishguard_db;
USE phishguard_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user', -- 'user' or 'admin'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Scan History Table
CREATE TABLE IF NOT EXISTS scan_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    url VARCHAR(512) NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'safe' or 'phishing'
    confidence FLOAT NOT NULL,    -- value between 0.00 and 100.00
    risk_level VARCHAR(20) NOT NULL, -- 'Low', 'Medium', 'High'
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Detailed Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scan_id INT NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    summary TEXT NULL,
    recommendations TEXT NULL, -- text lines detailing safety rules
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scan_id) REFERENCES scan_history(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Initial Admin User Mock DDL (Optional seed, password: 'AdminPassword123')
-- Note: The first registration on the web UI automatically assigns the admin role for demo ease.
-- INSERT INTO users (username, email, password_hash, role) 
-- VALUES ('admin', 'admin@phishguard.ai', '$2b$12$K1rZ2WbA2.3hZ1o...[bcrypt-hash-here]', 'admin');
