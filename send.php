<?php
/**
 * Contact Form with Mail Function and Database Storage Using PHP and MySQL
 * File: send.php
 * Description: Contact Form Processor - Validation, Database Insertion & PHPMailer Dispatch
 */

require_once 'config.php';

// Require PHPMailer classes (if installed via Composer or autoloader)
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

// Only process POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: contact.php");
    exit();
}

$errors = [];

// ==========================================
// 1. CSRF TOKEN VERIFICATION
// ==========================================
$submitted_csrf = $_POST['csrf_token'] ?? '';
if (!verify_csrf_token($submitted_csrf)) {
    $errors[] = "Security check failed (Invalid CSRF Token). Please refresh and try again.";
}

// ==========================================
// 2. INPUT SANITIZATION & CAPTURE
// ==========================================
$name    = sanitize_input($_POST['name'] ?? '');
$email   = sanitize_input($_POST['email'] ?? '');
$phone   = sanitize_input($_POST['phone'] ?? '');
$subject = sanitize_input($_POST['subject'] ?? '');
$message = sanitize_input($_POST['message'] ?? '');

// Preserve old input values for form repopulation on error
$_SESSION['old_input'] = [
    'name'    => $name,
    'email'   => $email,
    'phone'   => $phone,
    'subject' => $subject,
    'message' => $message
];

// ==========================================
// 3. SERVER-SIDE INPUT VALIDATION
// ==========================================

// Validate Name
if (empty($name)) {
    $errors[] = "Full Name is required.";
} elseif (strlen($name) < 2) {
    $errors[] = "Full Name must be at least 2 characters long.";
} elseif (strlen($name) > 100) {
    $errors[] = "Full Name cannot exceed 100 characters.";
}

// Validate Email
if (empty($email)) {
    $errors[] = "Email address is required.";
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = "Please enter a valid email address format (e.g. user@example.com).";
}

// Validate Phone Number
if (empty($phone)) {
    $errors[] = "Phone number is required.";
} elseif (!preg_match('/^[0-9+\-\s()]{7,15}$/', $phone)) {
    $errors[] = "Please enter a valid phone number (7 to 15 digits).";
}

// Validate Subject
if (empty($subject)) {
    $errors[] = "Subject is required.";
} elseif (strlen($subject) < 3) {
    $errors[] = "Subject must be at least 3 characters long.";
} elseif (strlen($subject) > 150) {
    $errors[] = "Subject cannot exceed 150 characters.";
}

// Validate Message
if (empty($message)) {
    $errors[] = "Message content is required.";
} elseif (strlen($message) < 10) {
    $errors[] = "Message must be at least 10 characters long.";
}

// If validation errors exist, redirect back with errors
if (!empty($errors)) {
    $_SESSION['flash_errors'] = $errors;
    header("Location: contact.php");
    exit();
}

// ==========================================
// 4. DATABASE INSERTION (MySQL / PDO)
// ==========================================
$db_inserted = false;
$inserted_id = null;

if ($pdo) {
    try {
        $isSqlite = ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite');
        $timeFunc = $isSqlite ? "datetime('now')" : "NOW()";
        $sql = "INSERT INTO contacts (name, email, phone, subject, message, created_at) 
                VALUES (:name, :email, :phone, :subject, :message, {$timeFunc})";
        
        $stmt = $pdo->prepare($sql);
        
        $stmt->bindParam(':name', $name, PDO::PARAM_STR);
        $stmt->bindParam(':email', $email, PDO::PARAM_STR);
        $stmt->bindParam(':phone', $phone, PDO::PARAM_STR);
        $stmt->bindParam(':subject', $subject, PDO::PARAM_STR);
        $stmt->bindParam(':message', $message, PDO::PARAM_STR);
        
        $stmt->execute();
        $db_inserted = true;
        $inserted_id = $pdo->lastInsertId();
    } catch (PDOException $e) {
        error_log("Database Insertion Error: " . $e->getMessage());
        $_SESSION['flash_errors'] = ["A database error occurred while saving your inquiry. Please try again later."];
        header("Location: contact.php");
        exit();
    }
} else {
    // Fallback if PDO connection failed
    $_SESSION['flash_errors'] = ["Unable to connect to database server. Please check MySQL configuration."];
    header("Location: contact.php");
    exit();
}

// ==========================================
// 5. EMAIL NOTIFICATION VIA PHPMAILER (SMTP)
// ==========================================
$mail_sent = false;
$mail_error = '';

if ($db_inserted) {
    // Check if PHPMailer is available and SMTP user is configured
    if (class_exists('PHPMailer\PHPMailer\PHPMailer')) {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host       = SMTP_HOST;
            $mail->SMTPAuth   = SMTP_AUTH;
            $mail->Username   = SMTP_USER;
            $mail->Password   = SMTP_PASS;
            $mail->SMTPSecure = (SMTP_ENCRYPTION === 'ssl') ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port       = SMTP_PORT;
            $mail->Timeout    = 10; // Timeout after 10s to keep response fast

            // Recipients
            $mail->setFrom(SMTP_USER !== 'your_email@gmail.com' ? SMTP_USER : 'no-reply@contactsys.org', 'Contact Form System');
            $mail->addAddress(ADMIN_EMAIL, 'System Administrator');
            $mail->addReplyTo($email, $name);

            // Content
            $mail->isHTML(true);
            $mail->Subject = "New Contact Inquiry [#" . $inserted_id . "]: " . $subject;
            
            // Build HTML Email Body
            $mailBody = "
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;'>
                <div style='background-color: #0f172a; color: #ffffff; padding: 20px; text-align: center;'>
                    <h2 style='margin: 0; font-size: 20px;'>New Contact Submission</h2>
                    <p style='margin: 5px 0 0 0; font-size: 13px; color: #94a3b8;'>Contact Form & Mail System - Mini Project</p>
                </div>
                <div style='padding: 25px; background-color: #ffffff;'>
                    <table style='width: 100%; border-collapse: collapse;'>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155; width: 30%;'>Ticket ID:</td>
                            <td style='padding: 8px 0; color: #0f172a;'>#" . e($inserted_id) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155;'>Sender Name:</td>
                            <td style='padding: 8px 0; color: #0f172a;'>" . e($name) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155;'>Email Address:</td>
                            <td style='padding: 8px 0; color: #0f172a;'><a href='mailto:" . e($email) . "'>" . e($email) . "</a></td>
                        </tr>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155;'>Phone Number:</td>
                            <td style='padding: 8px 0; color: #0f172a;'>" . e($phone) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155;'>Subject:</td>
                            <td style='padding: 8px 0; color: #0f172a;'>" . e($subject) . "</td>
                        </tr>
                        <tr>
                            <td style='padding: 8px 0; font-weight: bold; color: #334155;'>Submitted Date:</td>
                            <td style='padding: 8px 0; color: #0f172a;'>" . date('d M Y, h:i A') . "</td>
                        </tr>
                    </table>
                    <hr style='border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;'>
                    <h4 style='color: #0f172a; margin-bottom: 10px;'>Message Content:</h4>
                    <div style='background-color: #f8fafc; padding: 15px; border-radius: 6px; border-left: 4px solid #3b82f6; color: #334155; line-height: 1.6;'>
                        " . nl2br(e($message)) . "
                    </div>
                </div>
                <div style='background-color: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b;'>
                    This automated email was sent from your Contact Form system. Log into the admin portal to manage inquiries.
                </div>
            </div>";

            $mail->Body    = $mailBody;
            $mail->AltBody = "New Contact Inquiry from " . $name . "\nEmail: " . $email . "\nPhone: " . $phone . "\nSubject: " . $subject . "\nMessage:\n" . $message;

            // Send Email
            $mail->send();
            $mail_sent = true;
        } catch (Exception $e) {
            // Log mail failure without interrupting database success
            $mail_error = "SMTP Mail Error: " . $mail->ErrorInfo;
            error_log($mail_error);
        }
    }
}

// Clear old form input on successful insertion
unset($_SESSION['old_input']);

// Build success notification message
$success_msg = "Thank you, " . e($name) . "! Your message has been submitted successfully and stored in our database (Ref ID: #" . $inserted_id . ").";

if ($mail_sent) {
    $success_msg .= " An email notification was also dispatched to the administrator.";
} else {
    $success_msg .= " (Note: Email notification dispatch skipped or unconfigured, but your record is safely preserved in MySQL).";
}

$_SESSION['flash_success'] = $success_msg;
header("Location: contact.php");
exit();
?>
