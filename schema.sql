-- Database Schema for EduTrack Pro (AWS RDS MySQL Version)

-- Users table for RBAC
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'viewer') DEFAULT 'viewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table for Resource Management
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    gpa DECIMAL(3,2) NOT NULL,
    department VARCHAR(100),
    enrollment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activity Logs table
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert Mock Students (Using INSERT IGNORE to prevent duplicate errors)
INSERT IGNORE INTO students (first_name, last_name, email, gpa, department, enrollment_date) VALUES
('John', 'Doe', 'john.doe@university.edu', 3.85, 'Computer Science', '2023-09-01'),
('Jane', 'Smith', 'jane.smith@university.edu', 3.92, 'Physics', '2023-09-01'),
('Michael', 'Brown', 'michael.b@university.edu', 3.45, 'Mathematics', '2024-01-15');