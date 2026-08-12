-- =========================================================================
-- Contact Form with Mail Function and Database Storage Using PHP and MySQL
-- B.Sc. Computer Science Mini Project
-- Database Schema & Initial Seed Data
-- =========================================================================

-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `contact_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `contact_db`;

-- --------------------------------------------------------
-- Table structure for table `contacts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `contacts`;
CREATE TABLE IF NOT EXISTS `contacts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  `subject` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `admins`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `admins`;
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Dumping initial seed data for table `admins`
-- Account Credentials:
-- Username: CSdept
-- Password: CS@1234 (stored as BCrypt hash)
-- --------------------------------------------------------
INSERT INTO `admins` (`id`, `username`, `password`, `created_at`) VALUES
(1, 'CSdept', '$2b$10$eRxxOTF8dTK78SkRnfDjjuzWI9dmldH7prYzIipNzui45UFrwBKfi', NOW())
ON DUPLICATE KEY UPDATE `username` = VALUES(`username`);

-- --------------------------------------------------------
-- Dumping sample contact records for testing/demonstration
-- --------------------------------------------------------
INSERT INTO `contacts` (`id`, `name`, `email`, `phone`, `subject`, `message`, `created_at`) VALUES
(1, 'Rahul Sharma', 'rahul.sharma@example.com', '9876543210', 'B.Sc. Project Guidance Query', 'Hello Sir, I would like to inquire about the project documentation and evaluation parameters for the upcoming mini project presentation.', NOW() - INTERVAL 2 DAY),
(2, 'Priya Patel', 'priya.patel@example.com', '9123456780', 'Course Admission Feedback', 'Respected Team, I am writing to express my appreciation for the detailed web development curriculum provided in the B.Sc Computer Science program.', NOW() - INTERVAL 1 DAY),
(3, 'Amit Kumar', 'amit.kumar@example.com', '9988776655', 'Technical Support Request', 'Greetings, I am testing the contact form functionality and database prepared statement execution for our college evaluation.', NOW());

-- --------------------------------------------------------
-- End of Database SQL Script
-- --------------------------------------------------------
