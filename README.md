# Contact Form with Mail Function and Database Storage Using PHP and MySQL

**B.Sc. Computer Science Mini Project**

A complete, fully functional web application mini project built with **PHP 8**, **MySQL**, **PHPMailer (SMTP)**, **Bootstrap 5**, and **JavaScript**.

---

## 📌 Project Overview
This project provides an automated, secure web contact form system. When a user fills out the contact form, the data is:
1. Validated on both client-side (JavaScript) and server-side (PHP).
2. Sanitized and stored persistently in a **MySQL database** using PDO prepared statements to prevent SQL injection.
3. Dispatched as an HTML notification email to the system administrator using **PHPMailer with SMTP**.
4. Accessible via a password-protected **Admin Management Dashboard** featuring metrics, real-time search, pagination, detailed message view, and message deletion.

---

## 🔑 Admin Login Credentials
* **Login URL:** `/admin/login.php`
* **Username:** `CSdept`
* **Password:** `CS@1234`

*(Note: Passwords are hashed using BCrypt (`password_hash()`) and verified via `password_verify()`).*

---

## 🛠️ Tech Stack & Dependencies
* **Backend:** PHP 8.0+
* **Database:** MySQL / MariaDB (PDO Extension)
* **Mail Transport:** PHPMailer (SMTP Protocol)
* **Frontend:** HTML5, CSS3, JavaScript (ES6+), Bootstrap 5.3
* **Security:** CSRF Tokens, Prepared Statements, Input Sanitization, BCrypt Hashing, Session Protection

---

## 📁 Project Folder Structure
```text
contact_project/
│
├── index.php             # Home page with hero section & project overview
├── about.php             # Detailed project documentation & system modules
├── contact.php           # User contact form with validation UI
├── send.php              # Form processor (PDO insertion & PHPMailer dispatch)
├── config.php            # Database PDO settings, SMTP config & security helpers
├── database.sql          # Complete MySQL database creation script with seed data
├── composer.json         # Composer package manifest (PHPMailer)
├── README.md             # Detailed mini project documentation
├── .replit               # Replit configuration file
├── replit.nix            # Replit Nix dependencies package file
│
├── admin/
│   ├── login.php         # Secure admin login interface
│   ├── dashboard.php     # Message metrics, search, pagination & table
│   ├── view.php          # Detailed view for individual messages
│   ├── delete.php        # Delete message handler
│   ├── smtp_settings.php# SMTP setting session updater
│   └── logout.php        # Destroys session & logs out
│
├── includes/
│   ├── header.php        # Navigation bar & HTML top template
│   ├── footer.php        # Footer template & JavaScript includes
│   └── auth.php          # Session authorization middleware
│
├── css/
│   └── style.css         # Custom responsive styling
│
└── js/
    └── validation.js     # Real-time client-side form validation & character counter
```

---

## 🗄️ Database Setup (`contact_db`)

1. Open **phpMyAdmin** (or MySQL CLI).
2. Create a new database named `contact_db` or import `database.sql` directly:
   ```sql
   CREATE DATABASE IF NOT EXISTS contact_db;
   USE contact_db;
   ```
3. Import the `database.sql` script included in the root directory.
4. Tables created:
   * **`contacts`**: Stores name, email, phone, subject, message, created_at.
   * **`admins`**: Stores admin username, BCrypt password hash, created_at.

---

## ⚙️ SMTP Mail Configuration
In `config.php` (or via the Admin Dashboard > SMTP Settings modal):
```php
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'your_gmail@gmail.com');
define('SMTP_PASS', 'your_app_password'); // Use Gmail App Password
define('ADMIN_EMAIL', 'admin@example.com');
```
*Note: If SMTP is not configured or fails, the system safely catches the exception and guarantees that the contact inquiry is still stored in MySQL!*

---

## 🚀 How to Run the Project Locally (XAMPP / WAMP)

1. Download or clone this repository into your XAMPP `htdocs` directory (e.g., `C:/xampp/htdocs/contact_project/`).
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open phpMyAdmin (`http://localhost/phpmyadmin/`), create `contact_db`, and import `database.sql`.
4. Open your browser and navigate to:
   * Public Home Page: `http://localhost/contact_project/`
   * Contact Form: `http://localhost/contact_project/contact.php`
   * Admin Portal: `http://localhost/contact_project/admin/login.php`

---

## ⚡ Replit Deployment & Setup Guide

This project is fully configured for Replit. Follow these steps to host on Replit:

1. **Create a New Repl:**
   * Go to [Replit.com](https://replit.com), click **+ Create Repl**, choose **PHP** or **Import from GitHub**.
2. **Database Setup on Replit:**
   * **Option A (Replit Database / SQLite PDO):** Replit supports SQLite natively via PDO (`pdo_sqlite`). In `config.php`, update the PDO DSN to `sqlite:contact_db.sqlite` if MySQL is unavailable.
   * **Option B (Free Cloud MySQL):** Connect to a free cloud MySQL database (such as Supabase, PlanetScale, or Aiven) by placing host, user, password, and port inside Replit Secrets (`.env`).
3. **Run the Application:**
   * Click the **Run** button. Replit automatically starts the PHP built-in web server:
     `php -S 0.0.0.0:8000`
   * Access the live preview window in Replit!

---

## 🎓 College Project Documentation (B.Sc. Computer Science)

### 1. Project Objectives
* Develop a secure contact form web interface with dual-layer input validation.
* Eliminate SQL injection vulnerabilities by enforcing PDO parameterized prepared statements.
* Integrate automated email notification dispatch using PHPMailer and SMTP.
* Design a password-protected administrative dashboard for message management.

### 2. Existing System vs. Proposed System
| Parameter | Existing System (Traditional HTML / mailto) | Proposed System (PHP + MySQL + SMTP) |
|---|---|---|
| **Data Persistence** | None (Messages lost if mail fails) | Guaranteed MySQL database record storage |
| **Security** | Vulnerable to XSS and Spam | CSRF token, sanitization, PDO statements |
| **Notifications** | Unreliable client mailto links | Server-side PHPMailer SMTP notification |
| **Admin Control** | No central record management | Interactive dashboard with search & pagination |

### 3. System Modules
1. **User Interface & Form Module:** Bootstrap 5 responsive layout with client-side JavaScript validation.
2. **Server-Side Processing Module:** PHP sanitization, CSRF token validation, error logging.
3. **Database Management Module:** MySQL PDO connection executing prepared statements.
4. **Mail Dispatch Module:** PHPMailer SMTP transport sending HTML email alerts.
5. **Administrative Management Module:** BCrypt password authentication, session protection, search, pagination, record viewing, and deletion.

### 4. Hardware & Software Requirements
* **Software:** PHP 8+, MySQL 5.7+, Apache/Nginx Web Server, Modern Web Browser.
* **Hardware:** Intel Core i3+, 4GB RAM, 100MB Disk Space.

---
*Developed for B.Sc. Computer Science Mini Project Evaluation.*
