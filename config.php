<?php
/**
 * Contact Form with Mail Function and Database Storage Using PHP and MySQL
 * B.Sc. Computer Science Mini Project
 * 
 * File: config.php
 * Description: Database Connection, Session Management, SMTP Config & Helper Functions
 */

// Start session securely if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// System Timezone
date_default_timezone_set('Asia/Kolkata');

// ==========================================
// 1. DATABASE CONFIGURATION (MySQL)
// ==========================================
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'contact_db');
define('DB_PORT', '3306');

// Global PDO Instance Variable
$pdo = null;

try {
    // Data Source Name (DSN) for PDO MySQL
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=utf8mb4";
    
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    // Fallback to SQLite database if available
    if (extension_loaded('pdo_sqlite') && file_exists(__DIR__ . '/contact_db.sqlite')) {
        try {
            $pdo = new PDO("sqlite:" . __DIR__ . '/contact_db.sqlite');
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch (PDOException $sqliteEx) {
            error_log("SQLite PDO Fallback Error: " . $sqliteEx->getMessage());
        }
    } else {
        error_log("Database Connection Error: " . $e->getMessage());
    }
}

// ==========================================
// 2. SMTP MAIL CONFIGURATION (PHPMailer)
// ==========================================
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587); // 587 for TLS, 465 for SSL
define('SMTP_USER', 'your_email@gmail.com'); // Admin email username
define('SMTP_PASS', 'your_app_password');   // App password (not real password)
define('ADMIN_EMAIL', 'admin@example.com');  // Email to receive contact notifications
define('SMTP_ENCRYPTION', 'tls');            // 'tls' or 'ssl'
define('SMTP_AUTH', true);

// ==========================================
// 3. HELPER & SECURITY FUNCTIONS
// ==========================================

/**
 * Escapes HTML output to prevent Cross-Site Scripting (XSS)
 * 
 * @param string $data
 * @return string
 */
function e($data) {
    return htmlspecialchars(trim((string)$data), ENT_QUOTES, 'UTF-8');
}

/**
 * Generates CSRF Token for form security
 * 
 * @return string
 */
function generate_csrf_token() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Validates CSRF Token submitted with POST
 * 
 * @param string $token
 * @return bool
 */
function verify_csrf_token($token) {
    if (isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token)) {
        return true;
    }
    return false;
}

/**
 * Sanitizes input string
 * 
 * @param string $data
 * @return string
 */
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    return filter_var($data, FILTER_DEFAULT);
}
?>
