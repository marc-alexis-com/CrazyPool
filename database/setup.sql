-- database/setup.sql

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS crazypool;
USE crazypool;

-- Users table - stores user information
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  date_of_birth DATE NOT NULL,
  photo_id INT DEFAULT 1,
  user_type ENUM('member', 'admin') DEFAULT 'member',
  creation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pools table - stores information about available swimming pools
CREATE TABLE IF NOT EXISTS Pools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  description TEXT,
  capacity INT NOT NULL,
  image_path VARCHAR(255),
  level_required INT DEFAULT 0 -- Minimum score required for this pool
);

-- Lockers table - stores locker information for each pool
CREATE TABLE IF NOT EXISTS Lockers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pool_id INT NOT NULL,
  locker_number VARCHAR(10) NOT NULL,
  is_assigned BOOLEAN DEFAULT FALSE,
  user_id INT DEFAULT NULL,
  FOREIGN KEY (pool_id) REFERENCES Pools(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL,
  UNIQUE (pool_id, locker_number)
);

-- TestResults table - stores quiz results for users
CREATE TABLE IF NOT EXISTS TestResults (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  score INT NOT NULL,
  level_determined VARCHAR(50) NOT NULL, -- Shark, Dolphin, Turtle, etc.
  preferences TEXT, -- JSON preferences stored as text
  completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- MemberCards table - stores membership card information
CREATE TABLE IF NOT EXISTS MemberCards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  pool_id INT NOT NULL,
  locker_id INT NOT NULL,
  issue_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expiry_date TIMESTAMP DEFAULT (DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 1 YEAR)), -- Default expiry is 1 year
  card_number VARCHAR(20) UNIQUE NOT NULL,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (pool_id) REFERENCES Pools(id) ON DELETE CASCADE,
  FOREIGN KEY (locker_id) REFERENCES Lockers(id) ON DELETE CASCADE
);

-- Activities table for tracking user actions
CREATE TABLE IF NOT EXISTS Activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  activity_type ENUM('registration', 'login', 'quiz', 'assignment', 'admin') NOT NULL,
  description VARCHAR(255) NOT NULL,
  pool_id INT DEFAULT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (pool_id) REFERENCES Pools(id) ON DELETE SET NULL
);

-- Create indexes for faster queries
CREATE INDEX idx_activities_user ON Activities (user_id);
CREATE INDEX idx_activities_pool ON Activities (pool_id);
CREATE INDEX idx_activities_timestamp ON Activities (timestamp);

-- Insert sample pools
INSERT INTO Pools (name, address, description, capacity, image_path, level_required) VALUES
('Olympic Pool', '123 Sports Street, London', '50m Olympic pool with 8 lanes', 100, '/images/pools/olympic.jpg', 12),
('Family Aquatic Center', '45 Leisure Avenue, Manchester', 'Family-friendly aquatic center with slides', 150, '/images/pools/family.jpg', 5),
('Municipal Aquatic Center', '78 Maritime Boulevard, Liverpool', 'Aquatic center with indoor and outdoor pools', 80, '/images/pools/municipal.jpg', 8),
('Aqua Wellness', '12 Wellness Street, Birmingham', 'Relaxation space with therapeutic pools', 60, '/images/pools/wellness.jpg', 3);

-- Insert sample lockers for each pool
-- Olympic Pool (10 lockers)
INSERT INTO Lockers (pool_id, locker_number, is_assigned)
VALUES 
(1, 'A001', FALSE), (1, 'A002', FALSE), (1, 'A003', FALSE), (1, 'A004', FALSE), (1, 'A005', FALSE),
(1, 'A006', FALSE), (1, 'A007', FALSE), (1, 'A008', FALSE), (1, 'A009', FALSE), (1, 'A010', FALSE);

-- Family Aquatic Center (10 lockers)
INSERT INTO Lockers (pool_id, locker_number, is_assigned)
VALUES 
(2, 'B001', FALSE), (2, 'B002', FALSE), (2, 'B003', FALSE), (2, 'B004', FALSE), (2, 'B005', FALSE),
(2, 'B006', FALSE), (2, 'B007', FALSE), (2, 'B008', FALSE), (2, 'B009', FALSE), (2, 'B010', FALSE);

-- Municipal Aquatic Center (10 lockers)
INSERT INTO Lockers (pool_id, locker_number, is_assigned)
VALUES 
(3, 'C001', FALSE), (3, 'C002', FALSE), (3, 'C003', FALSE), (3, 'C004', FALSE), (3, 'C005', FALSE),
(3, 'C006', FALSE), (3, 'C007', FALSE), (3, 'C008', FALSE), (3, 'C009', FALSE), (3, 'C010', FALSE);

-- Aqua Wellness (10 lockers)
INSERT INTO Lockers (pool_id, locker_number, is_assigned)
VALUES 
(4, 'D001', FALSE), (4, 'D002', FALSE), (4, 'D003', FALSE), (4, 'D004', FALSE), (4, 'D005', FALSE),
(4, 'D006', FALSE), (4, 'D007', FALSE), (4, 'D008', FALSE), (4, 'D009', FALSE), (4, 'D010', FALSE);

-- Create admin user
-- Note: The password will be hashed in the application; this is just for setup
INSERT INTO Users (username, password, email, first_name, last_name, date_of_birth, user_type) 
VALUES ('admin', '$2b$10$3euPAVUs8/mCuMqBFHTbCeS26G4I5yCR5RKUhHSb5wQTEkx7YTILi', 'admin@crazypool.com', 'Admin', 'User', '1990-01-01', 'admin');
-- This creates an admin user with password 'admin123'