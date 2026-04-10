-- ============================================================
--  database.sql — Run this FIRST in MySQL Workbench or terminal
--  Command:  mysql -u root -p < database.sql
-- ============================================================

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS burnout_db;

-- 2. Use it
USE burnout_db;

-- 3. Create the users table
CREATE TABLE IF NOT EXISTS users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    age           INT           NOT NULL,
    working_hours FLOAT         NOT NULL,
    stress_level  INT           NOT NULL,
    sleep_hours   FLOAT         NOT NULL,
    satisfaction  INT           NOT NULL,
    burnout_score FLOAT         NOT NULL
);

-- 4. Optional sample data
INSERT INTO users (name, age, working_hours, stress_level, sleep_hours, satisfaction, burnout_score)
VALUES
    ('Arjun Sharma',  25, 10, 8, 5, 3, 14.50),
    ('Priya Mehta',   30,  8, 5, 7, 6,  3.90),
    ('Rohit Verma',   28,  9, 7, 6, 4,  9.20),
    ('Sneha Kulkarni',23, 12, 9, 4, 2, 18.60),
    ('Dev Patel',     32,  7, 4, 8, 8, -0.90);

-- 5. Verify
SELECT * FROM users;
