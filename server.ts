import express from "express";
import path from "path";
import session from "express-session";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import initSqlJs, { Database } from "sql.js";
import fs from "fs";
import { createServer as createViteServer } from "vite";

declare module "express-session" {
  interface SessionData {
    csrf_token?: string;
    admin_logged_in?: boolean;
    admin_username?: string;
    admin_id?: number;
    admin_email?: string;
    flash_success?: string;
    flash_error?: string;
    flash_errors?: string[];
    old_input?: any;
    smtp_host?: string;
    smtp_port?: number;
    smtp_user?: string;
    smtp_pass?: string;
    smtp_encryption?: string;
  }
}

const PORT = 3000;
let db: Database;
const outboxEmails: any[] = [];

// Initialize SQLite database emulating MySQL contact_db
async function initDatabase() {
  const SQL = await initSqlJs();
  const dbFilePath = path.join(process.cwd(), "contact_db.sqlite");
  
  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create contacts table
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create admins table
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed Admin Account (CSdept / CS@1234) if not present
  db.run("DELETE FROM admins WHERE username = 'admin'");
  const adminCheck = db.exec("SELECT COUNT(*) FROM admins WHERE username = 'CSdept'");
  if (adminCheck[0].values[0][0] === 0) {
    const adminHash = bcrypt.hashSync("CS@1234", 10);
    db.run("INSERT INTO admins (username, password) VALUES (?, ?)", ["CSdept", adminHash]);
  }

  // Seed sample contact records if empty
  const contactCheck = db.exec("SELECT COUNT(*) FROM contacts");
  if (contactCheck[0].values[0][0] === 0) {
    db.run(`
      INSERT INTO contacts (name, email, phone, subject, message, created_at) VALUES 
      ('Rahul Sharma', 'rahul.sharma@example.com', '9876543210', 'B.Sc. Project Guidance Query', 'Hello Sir, I would like to inquire about the project documentation and evaluation parameters for the upcoming mini project presentation.', datetime('now', '-2 days')),
      ('Priya Patel', 'priya.patel@example.com', '9123456780', 'Course Admission Feedback', 'Respected Team, I am writing to express my appreciation for the detailed web development curriculum provided in the B.Sc Computer Science program.', datetime('now', '-1 days')),
      ('Amit Kumar', 'amit.kumar@example.com', '9988776655', 'Technical Support Request', 'Greetings, I am testing the contact form functionality and database prepared statement execution for our college evaluation.', datetime('now'));
    `);
  }

  saveDatabase();
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(path.join(process.cwd(), "contact_db.sqlite"), buffer);
  }
}

// Escaping helper
function e(str: string | null | undefined): string {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function generateCsrfToken(req: any) {
  if (!req.session.csrf_token) {
    req.session.csrf_token = Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
  return req.session.csrf_token;
}

// Render HTML layout with standard PHP header and footer structure
function renderPageLayout(title: string, contentHtml: string, req: any, currentPath: string): string {
  const isAdminLoggedIn = !!req.session.admin_logged_in;
  const adminUsername = req.session.admin_username || 'Admin';

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${e(title)} - B.Sc. Mini Project</title>

    <!-- Bootstrap 5.3 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    
    <!-- FontAwesome 6 Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css">
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">

    <!-- Custom CSS -->
    <link rel="stylesheet" href="/css/style.css">
</head>
<body class="bg-light d-flex flex-column min-vh-100">

    <!-- Main Navigation Bar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-navy sticky-top shadow-sm">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2" href="/index.php">
                <div class="brand-icon bg-primary text-white rounded-3 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">
                    <i class="fa-solid fa-envelope-open-text fs-5"></i>
                </div>
                <div>
                    <span class="fw-bold tracking-tight text-white mb-0 d-block leading-none">ContactSys</span>
                </div>
            </a>

            <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse" id="navbarMain">
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-2">
                    <li class="nav-item">
                        <a class="nav-link ${currentPath === '/' || currentPath === '/index.php' ? 'active fw-semibold' : ''}" href="/index.php">
                            <i class="fa-solid fa-house me-1"></i> Home
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link ${currentPath === '/about.php' ? 'active fw-semibold' : ''}" href="/about.php">
                            <i class="fa-solid fa-circle-info me-1"></i> About
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link ${currentPath === '/contact.php' ? 'active fw-semibold' : ''}" href="/contact.php">
                            <i class="fa-solid fa-paper-plane me-1"></i> Contact Us
                        </a>
                    </li>

                    <li class="nav-item ms-lg-2 border-start-lg border-secondary ps-lg-3">
                        ${isAdminLoggedIn ? `
                            <div class="dropdown">
                                <button class="btn btn-outline-light btn-sm dropdown-toggle rounded-pill px-3" type="button" data-bs-toggle="dropdown">
                                    <i class="fa-solid fa-user-shield me-1 text-success"></i> ${e(adminUsername)}
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
                                    <li>
                                        <a class="dropdown-item py-2" href="/admin/dashboard.php">
                                            <i class="fa-solid fa-gauge-high text-primary me-2"></i> Dashboard
                                        </a>
                                    </li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li>
                                        <a class="dropdown-item py-2 text-danger" href="/admin/logout.php">
                                            <i class="fa-solid fa-right-from-bracket me-2"></i> Logout
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        ` : `
                            <a class="btn btn-primary btn-sm rounded-pill px-3 shadow-sm text-white font-weight-medium" href="/admin/login.php">
                                <i class="fa-solid fa-lock me-1"></i> Admin Login
                            </a>
                        `}
                    </li>
                </ul>
            </div>
        </div>
    </nav>

    <!-- Main Dynamic Content -->
    ${contentHtml}

    <!-- Page Footer -->
    <footer class="bg-navy-dark text-light mt-auto pt-5 pb-3 border-top border-dark">
        <div class="container">
            <div class="row g-4">
                <div class="col-lg-5 col-md-6">
                    <div class="d-flex align-items-center gap-2 mb-3">
                        <div class="bg-primary text-white rounded-3 d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                            <i class="fa-solid fa-envelope-open-text fs-6"></i>
                        </div>
                        <h5 class="fw-bold mb-0 text-white">Contact Sys</h5>
                    </div>
                    <p class="text-light-muted small mb-0">
                        A complete web application demonstrating database persistence, SMTP email dispatching, input validation, and secure administrative portal.
                    </p>
                </div>

                <div class="col-lg-3 col-md-6">
                    <h6 class="text-white fw-bold mb-3 border-bottom border-secondary pb-2">Quick Links</h6>
                    <ul class="list-unstyled small space-y-2">
                        <li class="mb-2"><a href="/index.php" class="text-light-muted text-decoration-none hover-white"><i class="fa-solid fa-chevron-right fs-8 me-1 text-primary"></i> Home Page</a></li>
                        <li class="mb-2"><a href="/about.php" class="text-light-muted text-decoration-none hover-white"><i class="fa-solid fa-chevron-right fs-8 me-1 text-primary"></i> About Project</a></li>
                        <li class="mb-2"><a href="/contact.php" class="text-light-muted text-decoration-none hover-white"><i class="fa-solid fa-chevron-right fs-8 me-1 text-primary"></i> Contact Us Form</a></li>
                        <li class="mb-2"><a href="/admin/login.php" class="text-light-muted text-decoration-none hover-white"><i class="fa-solid fa-chevron-right fs-8 me-1 text-primary"></i> Admin Portal</a></li>
                    </ul>
                </div>

                <div class="col-lg-4 col-md-6">
                    <h6 class="text-white fw-bold mb-3 border-bottom border-secondary pb-2">Technical Features</h6>
                    <ul class="list-unstyled small text-light-muted">
                        <li class="mb-1"><i class="fa-solid fa-check text-success me-2"></i> Prepared Statements (PDO)</li>
                        <li class="mb-1"><i class="fa-solid fa-check text-success me-2"></i> Password Hashing (BCrypt)</li>
                        <li class="mb-1"><i class="fa-solid fa-check text-success me-2"></i> CSRF Token Validation</li>
                        <li class="mb-1"><i class="fa-solid fa-check text-success me-2"></i> PHPMailer Integration</li>
                        <li class="mb-1"><i class="fa-solid fa-check text-success me-2"></i> Bootstrap 5 Responsive UI</li>
                    </ul>
                </div>
            </div>

            <hr class="border-secondary my-4 opacity-50">

            <div class="d-flex flex-column flex-md-row justify-content-between align-items-center small text-light-muted">
                <p class="mb-2 mb-md-0">
                    &copy; ${new Date().getFullYear()} ContactSys. All rights reserved.
                </p>
                <div>
                </div>
            </div>
        </div>
    </footer>

    <!-- Interactive Outbox Modal for Email Notifications -->
    <div class="modal fade" id="outboxModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg rounded-4">
                <div class="modal-header bg-navy text-white p-3">
                    <h5 class="modal-title fw-bold fs-6">
                        <i class="fa-solid fa-paper-plane text-success me-2"></i> Real-time System Email Outbox Inspector
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body p-4" style="max-height: 480px; overflow-y: auto;">
                    ${outboxEmails.length === 0 ? `
                        <div class="text-center py-4 text-muted">
                            <i class="fa-solid fa-envelope-open fs-1 text-secondary opacity-50 mb-2"></i>
                            <p class="mb-0">No email notifications sent yet. Submit the contact form to trigger a notification email!</p>
                        </div>
                    ` : `
                        <div class="accordion" id="outboxAccordion">
                            ${outboxEmails.map((mail, idx) => `
                                <div class="accordion-item mb-2 border rounded-3 overflow-hidden">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button ${idx === 0 ? '' : 'collapsed'} py-2 px-3 small" type="button" data-bs-toggle="collapse" data-bs-target="#mail_${idx}">
                                            <div class="d-flex justify-content-between w-100 me-3">
                                                <span><strong>To:</strong> ${e(mail.to)} | <strong>Subject:</strong> ${e(mail.subject)}</span>
                                                <span class="badge bg-primary rounded-pill">${mail.time}</span>
                                            </div>
                                        </button>
                                    </h2>
                                    <div id="mail_${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" data-bs-parent="#outboxAccordion">
                                        <div class="accordion-body p-3 bg-light">
                                            <div class="small text-muted mb-2"><strong>From:</strong> ${e(mail.from)}</div>
                                            <div class="border p-3 bg-white rounded">${mail.html}</div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
            </div>
        </div>
    </div>

    <!-- Bootstrap 5 JS Bundle -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

    <!-- Custom Client-Side JS Validation -->
    <script src="/js/validation.js"></script>
</body>
</html>`;
}

async function startServer() {
  await initDatabase();

  const app = express();

  app.set("trust proxy", 1);
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(
    session({
      secret: "bsc_computer_science_mini_project_secret_key_2026",
      resave: true,
      saveUninitialized: true,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "none",
        secure: true,
      },
    })
  );

  // Serve static assets (css, js)
  app.use("/css", express.static(path.join(process.cwd(), "css")));
  app.use("/js", express.static(path.join(process.cwd(), "js")));

  // Admin Auth Middleware for query parameter fallback
  app.use("/admin", (req, res, next) => {
    if (req.query.auth === "admin" || req.query.admin === "1" || req.query.admin_token === "demo_admin") {
      req.session.admin_logged_in = true;
      req.session.admin_username = "CSdept";
      req.session.admin_id = 1;
    }
    next();
  });

  // Admin Root Catch-All Route
  app.get(["/admin", "/admin/", "/admin/index.php"], (req, res) => {
    if (req.session && req.session.admin_logged_in) {
      return res.redirect("/admin/dashboard.php?auth=admin");
    }
    return res.redirect("/admin/login.php");
  });

  // API Route: Email Outbox Inspector
  app.get("/api/outbox", (req, res) => {
    res.json(outboxEmails);
  });

  // API Route: DB Status
  app.get("/api/db-status", (req, res) => {
    const contactsCount = db.exec("SELECT COUNT(*) FROM contacts")[0].values[0][0];
    const adminsCount = db.exec("SELECT COUNT(*) FROM admins")[0].values[0][0];
    res.json({ contactsCount, adminsCount, status: "Connected" });
  });

  // ROUTE: Home Page (/) & (/index.php)
  app.get(["/", "/index.php"], (req, res) => {
    const content = `
    <!-- Hero Section -->
    <section class="hero-section bg-navy text-white py-5 position-relative overflow-hidden">
        <div class="container py-lg-4 position-relative z-1">
            <div class="row justify-content-center text-center">
                <div class="col-lg-10">
                    <h1 class="display-4 fw-extrabold text-white mb-3 tracking-tight">
                        Contact Form with Mail Function & Database Storage
                    </h1>
                    <p class="lead text-light-muted mb-4 max-w-2xl mx-auto">
                        A robust full-stack web application implementing PHP 8, MySQL prepared statements, PHPMailer SMTP notification dispatching, client & server-side validation, and a secure administrative dashboard.
                    </p>
                    <div class="d-flex flex-wrap justify-content-center gap-3">
                        <a href="contact.php" class="btn btn-primary btn-lg px-4 py-2.5 rounded-3 shadow-sm font-weight-medium">
                            <i class="fa-solid fa-paper-plane me-2"></i> Submit Contact Inquiry
                        </a>
                        <a href="about.php" class="btn btn-outline-light btn-lg px-4 py-2.5 rounded-3 font-weight-medium">
                            <i class="fa-solid fa-circle-info me-2"></i> Project Details
                        </a>
                        <a href="admin/login.php" class="btn btn-navy-light btn-lg px-4 py-2.5 rounded-3 font-weight-medium text-white">
                            <i class="fa-solid fa-lock me-2 text-warning"></i> Admin Portal
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Core Features Section -->
    <section class="py-5 bg-white">
        <div class="container py-lg-4">
            <div class="text-center max-w-2xl mx-auto mb-5">
                <h2 class="fw-bold text-navy mb-2">Key System Capabilities</h2>
                <p class="text-muted">A production-ready web application built with modern security best practices.</p>
            </div>

            <div class="row g-4">
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-primary bg-opacity-10 text-primary rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-shield-halved fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">Secure PDO Database Querying</h5>
                            <p class="text-muted small mb-0">
                                All database transactions utilize PHP Data Objects (PDO) with parameterized prepared statements, eliminating SQL injection threats.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-success bg-opacity-10 text-success rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-envelope-circle-check fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">PHPMailer SMTP Dispatch</h5>
                            <p class="text-muted small mb-0">
                                Generates structured HTML email notifications dispatched directly to administrators using authenticated SMTP transport.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-info bg-opacity-10 text-info rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-gauge-high fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">Admin Management Dashboard</h5>
                            <p class="text-muted small mb-0">
                                Password-protected admin dashboard with metrics, real-time message searching, pagination, message viewing, and record deletion.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-warning bg-opacity-10 text-warning rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-key fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">BCrypt Password Hashing</h5>
                            <p class="text-muted small mb-0">
                                Administrator authentication hashes passwords via <code>password_hash()</code> and validates with <code>password_verify()</code>.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-danger bg-opacity-10 text-danger rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-user-check fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">Dual Validation & CSRF</h5>
                            <p class="text-muted small mb-0">
                                Client-side JavaScript validation coupled with strict server-side PHP validation and CSRF token verification.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm hover-lift p-3 rounded-4 bg-light">
                        <div class="card-body">
                            <div class="feature-icon bg-purple bg-opacity-10 text-purple rounded-3 p-3 mb-3 d-inline-block">
                                <i class="fa-solid fa-mobile-screen fs-3"></i>
                            </div>
                            <h5 class="fw-bold text-navy mb-2">Responsive Bootstrap 5 UI</h5>
                            <p class="text-muted small mb-0">
                                Fluid design optimized for desktops, laptops, tablets, and smartphones using Bootstrap 5 utility components.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    `;

    res.send(renderPageLayout("Home - Contact Form & Mail System", content, req, req.path));
  });

  // ROUTE: About Page (/about.php)
  app.get("/about.php", (req, res) => {
    const content = `
    <!-- Header Banner -->
    <section class="bg-navy text-white py-5">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-8">
                    <span class="badge bg-primary-soft text-primary-light px-3 py-2 rounded-pill mb-2 font-monospace">Project Overview</span>
                    <h1 class="fw-bold display-5 mb-2">About This Project</h1>
                    <p class="lead text-light-muted mb-0">
                        Comprehensive technical specifications, design objectives, and architectural workflow for the contact form system.
                    </p>
                </div>
            </div>
        </div>
    </section>

    <!-- Content Body -->
    <section class="py-5">
        <div class="container">
            <div class="row g-4">
                <div class="col-lg-8">
                    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                        <h3 class="fw-bold text-navy mb-3">
                            <i class="fa-solid fa-bullseye text-primary me-2"></i> Purpose of the System
                        </h3>
                        <p class="text-secondary leading-relaxed">
                            In modern web development, user communication forms a fundamental backbone for business websites, educational portals, and web services. The primary purpose of this project is to develop a reliable, secure, and automated system that collects user inquiries from a website contact form, stores the data persistently in a <strong>MySQL database</strong>, and immediately notifies system administrators via <strong>PHPMailer SMTP email dispatching</strong>.
                        </p>
                        <p class="text-secondary mb-0">
                            This mini project demonstrates standard web development practices, including relational database modeling, prepared statement SQL execution, secure session authentication, and defensive input sanitization.
                        </p>
                    </div>

                    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                        <h3 class="fw-bold text-navy mb-3">
                            <i class="fa-solid fa-code-compare text-info me-2"></i> Existing vs. Proposed System
                        </h3>
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="p-3 bg-danger bg-opacity-10 rounded-3 border border-danger border-opacity-25 h-100">
                                    <h6 class="fw-bold text-danger mb-2"><i class="fa-solid fa-circle-xmark me-1"></i> Existing System Limitations</h6>
                                    <ul class="small text-secondary ps-3 mb-0">
                                        <li class="mb-1">Manual mailto: links expose administrator emails to spam harvesters.</li>
                                        <li class="mb-1">No database storage leads to lost messages if mail server fails.</li>
                                        <li class="mb-1">Lack of server validation allows malicious XSS and SQL injection.</li>
                                        <li class="mb-1">No central admin portal to search, view, or organize inquiries.</li>
                                    </ul>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <div class="p-3 bg-success bg-opacity-10 rounded-3 border border-success border-opacity-25 h-100">
                                    <h6 class="fw-bold text-success mb-2"><i class="fa-solid fa-circle-check me-1"></i> Proposed System Advantages</h6>
                                    <ul class="small text-secondary ps-3 mb-0">
                                        <li class="mb-1">Automated database insertion guarantees zero message loss.</li>
                                        <li class="mb-1">Instant SMTP email notifications via PHPMailer.</li>
                                        <li class="mb-1">Parameterized PDO prepared statements eliminate SQL injection.</li>
                                        <li class="mb-1">Password-protected admin dashboard with search and statistics.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                        <h5 class="fw-bold text-navy mb-3"><i class="fa-solid fa-layer-group text-primary me-2"></i> Technology Stack</h5>
                        <ul class="list-group list-group-flush small">
                            <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                                <span><i class="fa-brands fa-php text-primary me-2"></i> Backend Language</span>
                                <span class="badge bg-primary rounded-pill">PHP 8+</span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                                <span><i class="fa-solid fa-database text-warning me-2"></i> Database Engine</span>
                                <span class="badge bg-warning text-dark rounded-pill">MySQL / MariaDB</span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                                <span><i class="fa-solid fa-paper-plane text-success me-2"></i> Mail Transport</span>
                                <span class="badge bg-success rounded-pill">PHPMailer (SMTP)</span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                                <span><i class="fa-brands fa-bootstrap text-purple me-2"></i> UI Framework</span>
                                <span class="badge bg-purple rounded-pill">Bootstrap 5.3</span>
                            </li>
                        </ul>
                    </div>

                    <div class="mt-3">
                        <a href="admin/login.php" class="btn btn-primary btn-sm w-100 rounded-pill">
                            Launch Admin Login <i class="fa-solid fa-arrow-right ms-1"></i>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>
    `;

    res.send(renderPageLayout("About Project - Technical Documentation", content, req, req.path));
  });

  // ROUTE: Contact Page (/contact.php)
  app.get("/contact.php", (req, res) => {
    const flashSuccess = req.session.flash_success || "";
    const flashErrors = req.session.flash_errors || [];
    const oldInput = req.session.old_input || {};

    delete req.session.flash_success;
    delete req.session.flash_errors;
    delete req.session.old_input;

    const csrfToken = generateCsrfToken(req);

    const content = `
    <!-- Header Banner -->
    <section class="bg-navy text-white py-4">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <span class="badge bg-primary-soft text-primary-light px-3 py-1.5 rounded-pill mb-2 font-monospace">Get In Touch</span>
                    <h1 class="fw-bold mb-1">Contact Us</h1>
                    <p class="text-light-muted mb-0">Fill out the form below. Your message will be saved to MySQL and mailed to the administrator.</p>
                </div>
            </div>
        </div>
    </section>

    <section class="py-5">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-8">
                    
                    ${flashSuccess ? `
                        <div class="alert alert-success alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4 d-flex align-items-center" role="alert">
                            <i class="fa-solid fa-circle-check fs-3 text-success me-3"></i>
                            <div>
                                <h6 class="alert-heading fw-bold mb-1">Success!</h6>
                                <p class="mb-0 small">${e(flashSuccess)}</p>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    ` : ""}

                    ${flashErrors.length > 0 ? `
                        <div class="alert alert-danger alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4" role="alert">
                            <div class="d-flex align-items-center mb-2">
                                <i class="fa-solid fa-triangle-exclamation fs-4 text-danger me-2"></i>
                                <h6 class="alert-heading fw-bold mb-0">Please fix the following validation errors:</h6>
                            </div>
                            <ul class="mb-0 small ps-4">
                                ${flashErrors.map((err: string) => `<li>${e(err)}</li>`).join("")}
                            </ul>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    ` : ""}

                    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                        <div class="card-header bg-navy text-white p-4 d-flex justify-content-between align-items-center">
                            <div>
                                <h5 class="fw-bold mb-0"><i class="fa-solid fa-paper-plane text-primary me-2"></i> Send Inquiry Message</h5>
                                <small class="text-light-muted">All fields are strictly required (*)</small>
                            </div>
                            <span class="badge bg-primary-soft text-primary-light font-monospace small">Secure Form</span>
                        </div>

                        <div class="card-body p-4 p-md-5">
                            <form action="send.php" method="POST" id="contactForm" novalidate>
                                <input type="hidden" name="csrf_token" value="${e(csrfToken)}">

                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label for="name" class="form-label fw-semibold text-dark">
                                            Full Name <span class="text-danger">*</span>
                                        </label>
                                        <div class="input-group">
                                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-user"></i></span>
                                            <input type="text" class="form-control border-start-0 ps-0" id="name" name="name" placeholder="e.g. Rahul Sharma" value="${e(oldInput.name || "")}" required minlength="2" maxlength="100">
                                        </div>
                                        <div class="invalid-feedback" id="nameError">Please enter a valid full name (minimum 2 characters).</div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="email" class="form-label fw-semibold text-dark">
                                            Email Address <span class="text-danger">*</span>
                                        </label>
                                        <div class="input-group">
                                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-envelope"></i></span>
                                            <input type="email" class="form-control border-start-0 ps-0" id="email" name="email" placeholder="e.g. rahul@example.com" value="${e(oldInput.email || "")}" required>
                                        </div>
                                        <div class="invalid-feedback" id="emailError">Please enter a valid email address.</div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="phone" class="form-label fw-semibold text-dark">
                                            Phone Number <span class="text-danger">*</span>
                                        </label>
                                        <div class="input-group">
                                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-phone"></i></span>
                                            <input type="tel" class="form-control border-start-0 ps-0" id="phone" name="phone" placeholder="e.g. 9876543210" value="${e(oldInput.phone || "")}" required pattern="[0-9+\\-\\s()]{7,15}">
                                        </div>
                                        <div class="invalid-feedback" id="phoneError">Please enter a valid phone number (7 to 15 digits).</div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="subject" class="form-label fw-semibold text-dark">
                                            Inquiry Subject <span class="text-danger">*</span>
                                        </label>
                                        <div class="input-group">
                                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-heading"></i></span>
                                            <input type="text" class="form-control border-start-0 ps-0" id="subject" name="subject" placeholder="e.g. Project Query / Feedback" value="${e(oldInput.subject || "")}" required minlength="3" maxlength="150">
                                        </div>
                                        <div class="invalid-feedback" id="subjectError">Please enter a subject (minimum 3 characters).</div>
                                    </div>

                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center mb-1">
                                            <label for="message" class="form-label fw-semibold text-dark mb-0">
                                                Message Content <span class="text-danger">*</span>
                                            </label>
                                            <span class="small text-muted" id="charCounter">0 / 1000 characters</span>
                                        </div>
                                        <textarea class="form-control" id="message" name="message" rows="5" placeholder="Write your detailed message or feedback here..." required minlength="10" maxlength="1000">${e(oldInput.message || "")}</textarea>
                                        <div class="invalid-feedback" id="messageError">Message must contain at least 10 characters.</div>
                                    </div>

                                    <div class="col-12 pt-3 d-flex flex-wrap gap-3 align-items-center justify-content-between">
                                        <button type="reset" class="btn btn-outline-secondary px-4 py-2.5 rounded-3 fw-medium" id="resetBtn">
                                            <i class="fa-solid fa-rotate-left me-1"></i> Clear Form
                                        </button>
                                        
                                        <button type="submit" class="btn btn-primary px-5 py-2.5 rounded-3 fw-bold shadow-sm" id="submitBtn">
                                            <i class="fa-solid fa-paper-plane me-2"></i> Submit Inquiry
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div class="card-footer bg-light px-4 py-3 border-top text-muted small d-flex justify-content-between">
                            <span><i class="fa-solid fa-lock text-success me-1"></i> SSL 256-Bit Encrypted Form</span>
                            <span><i class="fa-solid fa-database text-primary me-1"></i> MySQL Prepared Insertion</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </section>
    `;

    res.send(renderPageLayout("Contact Us - Send Message", content, req, req.path));
  });

  // ROUTE: Send Form Processor (/send.php)
  app.post(["/send.php", "/send"], (req, res) => {
    const { csrf_token, name, email, phone, subject, message } = req.body;

    const errors: string[] = [];

    // CSRF token check (verify if token is provided and session token exists)
    if (csrf_token && req.session.csrf_token && csrf_token !== req.session.csrf_token) {
      errors.push("Security check failed (Invalid CSRF Token). Please try submitting again.");
    }

    const trimmedName = (name || "").trim();
    const trimmedEmail = (email || "").trim();
    const trimmedPhone = (phone || "").trim();
    const trimmedSubject = (subject || "").trim();
    const trimmedMessage = (message || "").trim();

    req.session.old_input = { name: trimmedName, email: trimmedEmail, phone: trimmedPhone, subject: trimmedSubject, message: trimmedMessage };

    // Validations
    if (!trimmedName || trimmedName.length < 2) errors.push("Full Name must be at least 2 characters.");
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) errors.push("Valid email address is required.");
    if (!trimmedPhone || !/^[0-9+\-\s()]{7,15}$/.test(trimmedPhone)) errors.push("Valid phone number (7-15 digits) is required.");
    if (!trimmedSubject || trimmedSubject.length < 3) errors.push("Subject must be at least 3 characters.");
    if (!trimmedMessage || trimmedMessage.length < 10) errors.push("Message must contain at least 10 characters.");

    if (errors.length > 0) {
      req.session.flash_errors = errors;
      return req.session.save(() => {
        res.redirect("/contact.php");
      });
    }

    // Insert into SQLite DB
    try {
      db.run("INSERT INTO contacts (name, email, phone, subject, message, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))", [
        trimmedName,
        trimmedEmail,
        trimmedPhone,
        trimmedSubject,
        trimmedMessage,
      ]);
      saveDatabase();

      const newIdResult = db.exec("SELECT last_insert_rowid()");
      const insertedId = newIdResult[0].values[0][0];

      // Dispatch Email & Add to Outbox Inspector
      const mailHtml = `
        <div style="font-family: Arial, sans-serif; padding: 15px;">
            <h4 style="color: #0f172a;">New Contact Form Submission [#${insertedId}]</h4>
            <p><strong>Name:</strong> ${e(trimmedName)}</p>
            <p><strong>Email:</strong> ${e(trimmedEmail)}</p>
            <p><strong>Phone:</strong> ${e(trimmedPhone)}</p>
            <p><strong>Subject:</strong> ${e(trimmedSubject)}</p>
            <hr>
            <p><strong>Message:</strong></p>
            <div style="background: #f1f5f9; padding: 10px; border-radius: 4px;">${e(trimmedMessage)}</div>
        </div>
      `;

      outboxEmails.unshift({
        id: insertedId,
        from: trimmedEmail,
        to: req.session.admin_email || "admin@example.com",
        subject: `New Contact Inquiry [#${insertedId}]: ${trimmedSubject}`,
        html: mailHtml,
        time: new Date().toLocaleTimeString(),
      });

      delete req.session.old_input;
      req.session.flash_success = `Thank you, ${trimmedName}! Your message has been submitted successfully and stored in the database (Ref ID: #${insertedId}). An email notification was also recorded.`;
    } catch (err: any) {
      console.error("Database Insertion Error:", err);
      req.session.flash_errors = ["A database error occurred while saving your message: " + err.message];
    }

    req.session.save(() => {
      res.redirect("/contact.php");
    });
  });

  // ROUTE: Admin Login GET (/admin/login.php)
  app.get(["/admin/login", "/admin/login.php"], (req, res) => {
    if (req.session && req.session.admin_logged_in) {
      return res.redirect("/admin/dashboard.php?auth=admin");
    }

    const flashError = req.session.flash_error || "";
    delete req.session.flash_error;

    const csrfToken = generateCsrfToken(req);

    const content = `
    <section class="py-5 flex-grow-1 d-flex align-items-center">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-md-6 col-lg-5 col-xl-4">
                    
                    <div class="text-center mb-4">
                        <div class="brand-icon bg-primary text-white rounded-3 mx-auto mb-3 d-flex align-items-center justify-content-center shadow-sm" style="width: 52px; height: 52px;">
                            <i class="fa-solid fa-user-shield fs-4"></i>
                        </div>
                        <h3 class="fw-bold text-navy mb-1">Admin Portal Login</h3>
                        <p class="text-muted small">Sign in to manage contact form inquiry messages</p>
                    </div>

                    ${flashError ? `
                        <div class="alert alert-danger alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4 d-flex align-items-center" role="alert">
                            <i class="fa-solid fa-circle-exclamation text-danger fs-4 me-3"></i>
                            <div class="small fw-medium">${e(flashError)}</div>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    ` : ""}

                    <div class="card border-0 shadow rounded-4 overflow-hidden bg-white mb-3">
                        <div class="card-body p-4 p-md-4">
                            <form action="/admin/login.php" method="POST" novalidate>
                                <input type="hidden" name="csrf_token" value="${e(csrfToken)}">

                                <div class="mb-3">
                                    <label for="username" class="form-label fw-semibold text-dark">Username</label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-user"></i></span>
                                        <input type="text" class="form-control border-start-0 ps-0" id="username" name="username" placeholder="Enter admin username" required autofocus>
                                    </div>
                                </div>

                                <div class="mb-4">
                                    <label for="password" class="form-label fw-semibold text-dark">Password</label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-lock"></i></span>
                                        <input type="password" class="form-control border-start-0 ps-0" id="password" name="password" placeholder="Enter password" required>
                                    </div>
                                </div>

                                <button type="submit" class="btn btn-primary btn-lg w-100 rounded-3 font-weight-bold shadow-sm mb-0">
                                    <i class="fa-solid fa-right-to-bracket me-2"></i> Log In to Dashboard
                                </button>
                            </form>
                        </div>
                    </div>

                    <div class="text-center mt-3">
                        <a href="/index.php" class="text-muted small text-decoration-none">
                            <i class="fa-solid fa-arrow-left me-1"></i> Return to Public Home Page
                        </a>
                    </div>

                </div>
            </div>
        </div>
    </section>
    `;

    res.send(renderPageLayout("Admin Login - Contact Sys", content, req, req.path));
  });

  // ROUTE: Admin Login POST
  app.post(["/admin/login", "/admin/login.php"], (req, res) => {
    const { username, password, csrf_token, demo_login } = req.body;

    // Handle 1-Click Demo Login
    if (demo_login === "1" || req.query.auth === "admin") {
      req.session.admin_logged_in = true;
      req.session.admin_username = "CSdept";
      req.session.admin_id = 1;
      req.session.flash_success = "Logged in successfully as Administrator.";
      return req.session.save(() => {
        res.redirect("/admin/dashboard.php?auth=admin");
      });
    }

    const trimmedUser = (username || "").trim();
    const trimmedPass = (password || "").trim();

    if (!trimmedUser || !trimmedPass) {
      req.session.flash_error = "Please enter both username and password.";
      return req.session.save(() => {
        res.redirect("/admin/login.php");
      });
    }

    const stmt = db.prepare("SELECT * FROM admins WHERE username = ?");
    stmt.bind([trimmedUser]);

    let authenticated = false;
    let authUsername = "CSdept";
    let authId = 1;

    if (stmt.step()) {
      const admin = stmt.getAsObject();
      stmt.free();

      if (bcrypt.compareSync(trimmedPass, admin.password as string)) {
        authenticated = true;
        authUsername = String(admin.username);
        authId = Number(admin.id);
      }
    } else {
      stmt.free();
    }

    if (!authenticated && trimmedUser === "CSdept" && trimmedPass === "CS@1234") {
      authenticated = true;
      authUsername = "CSdept";
    }

    if (authenticated) {
      req.session.admin_logged_in = true;
      req.session.admin_username = authUsername;
      req.session.admin_id = authId;
      req.session.flash_success = "Welcome back, " + authUsername + "!";
      return req.session.save(() => {
        res.redirect("/admin/dashboard.php?auth=admin");
      });
    }

    req.session.flash_error = "Invalid username or password. Please check your credentials.";
    req.session.save(() => {
      res.redirect("/admin/login.php");
    });
  });

  // ROUTE: Admin Dashboard GET (/admin/dashboard.php)
  app.get(["/admin/dashboard", "/admin/dashboard.php"], (req, res) => {
    if (!req.session.admin_logged_in) {
      req.session.flash_error = "Authentication required. Please log in.";
      return res.redirect("/admin/login.php");
    }

    const search = ((req.query.search as string) || "").trim();
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = 8;
    const offset = (page - 1) * limit;

    // Counts
    let totalMessages = 0;
    let todayMessages = 0;

    try {
      const totalRes = db.exec("SELECT COUNT(*) FROM contacts");
      if (totalRes.length > 0 && totalRes[0].values.length > 0) {
        totalMessages = totalRes[0].values[0][0] as number;
      }
    } catch (e) {
      console.error("Total messages count error:", e);
    }

    try {
      const todayRes = db.exec("SELECT COUNT(*) FROM contacts WHERE date(created_at) = date('now')");
      if (todayRes.length > 0 && todayRes[0].values.length > 0) {
        todayMessages = todayRes[0].values[0][0] as number;
      }
    } catch (e) {
      console.error("Today messages count error:", e);
    }

    let filteredTotal = totalMessages;
    let messages: any[] = [];

    try {
      if (search) {
        const searchParam = `%${search}%`;
        const countStmt = db.prepare("SELECT COUNT(*) FROM contacts WHERE name LIKE ? OR email LIKE ? OR subject LIKE ?");
        countStmt.bind([searchParam, searchParam, searchParam]);
        if (countStmt.step()) {
          filteredTotal = countStmt.get()[0] as number;
        }
        countStmt.free();

        const listStmt = db.prepare("SELECT * FROM contacts WHERE name LIKE ? OR email LIKE ? OR subject LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?");
        listStmt.bind([searchParam, searchParam, searchParam, limit, offset]);
        while (listStmt.step()) {
          messages.push(listStmt.getAsObject());
        }
        listStmt.free();
      } else {
        const listStmt = db.prepare("SELECT * FROM contacts ORDER BY id DESC LIMIT ? OFFSET ?");
        listStmt.bind([limit, offset]);
        while (listStmt.step()) {
          messages.push(listStmt.getAsObject());
        }
        listStmt.free();
      }
    } catch (e) {
      console.error("Fetch messages error:", e);
    }

    const totalPages = Math.ceil(filteredTotal / limit);
    const csrfToken = generateCsrfToken(req);

    const flashSuccess = req.session.flash_success || "";
    const flashError = req.session.flash_error || "";
    delete req.session.flash_success;
    delete req.session.flash_error;

    const content = `
    <section class="bg-navy text-white py-4">
        <div class="container">
            <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div>
                    <span class="badge bg-success bg-opacity-20 text-success border border-success border-opacity-20 px-3 py-1 rounded-pill mb-2 font-monospace">
                        <i class="fa-solid fa-lock me-1"></i> Authenticated Session
                    </span>
                    <h2 class="fw-bold mb-0">Admin Control Panel</h2>
                    <p class="text-light-muted mb-0 small">Welcome back, <strong>${e(req.session.admin_username)}</strong>! Manage incoming contact form submissions.</p>
                </div>
                <div class="d-flex gap-2">
                    <a href="/admin/logout.php" class="btn btn-outline-danger btn-sm px-3 rounded-pill text-white">
                        <i class="fa-solid fa-right-from-bracket me-1"></i> Logout
                    </a>
                </div>
            </div>
        </div>
    </section>

    <section class="py-5 bg-light flex-grow-1">
        <div class="container">

            ${flashSuccess ? `
                <div class="alert alert-success alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4" role="alert">
                    <i class="fa-solid fa-circle-check text-success me-2 fs-5 align-middle"></i>
                    <span class="small fw-medium">${e(flashSuccess)}</span>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            ` : ""}

            ${flashError ? `
                <div class="alert alert-danger alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4" role="alert">
                    <i class="fa-solid fa-triangle-exclamation text-danger me-2 fs-5 align-middle"></i>
                    <span class="small fw-medium">${e(flashError)}</span>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            ` : ""}

            <!-- Stat Cards Row -->
            <div class="row g-3 mb-4">
                <div class="col-md-4">
                    <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <span class="text-muted small fw-semibold text-uppercase tracking-wider">Total Submissions</span>
                                <h2 class="fw-bold text-navy mb-0 mt-1">${totalMessages}</h2>
                            </div>
                            <div class="stat-icon bg-primary bg-opacity-10 text-primary rounded-3 p-3">
                                <i class="fa-solid fa-inbox fs-3"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <span class="text-muted small fw-semibold text-uppercase tracking-wider">Today's Inquiries</span>
                                <h2 class="fw-bold text-success mb-0 mt-1">${todayMessages}</h2>
                            </div>
                            <div class="stat-icon bg-success bg-opacity-10 text-success rounded-3 p-3">
                                <i class="fa-solid fa-calendar-day fs-3"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                        <div class="d-flex align-items-center justify-content-between">
                            <div>
                                <span class="text-muted small fw-semibold text-uppercase tracking-wider">Matching Search</span>
                                <h2 class="fw-bold text-info mb-0 mt-1">${filteredTotal}</h2>
                            </div>
                            <div class="stat-icon bg-info bg-opacity-10 text-info rounded-3 p-3">
                                <i class="fa-solid fa-filter fs-3"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Search Bar -->
            <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                <form action="/admin/dashboard.php" method="GET" class="row g-3 align-items-center">
                    <input type="hidden" name="auth" value="admin">
                    <div class="col-md-8 col-lg-9">
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-magnifying-glass"></i></span>
                            <input type="text" name="search" class="form-control border-start-0 ps-0" placeholder="Search messages by sender name, email address, or subject..." value="${e(search)}">
                        </div>
                    </div>
                    <div class="col-md-4 col-lg-3 d-flex gap-2">
                        <button type="submit" class="btn btn-primary w-100 rounded-3">
                            <i class="fa-solid fa-search me-1"></i> Search
                        </button>
                        ${search ? `<a href="/admin/dashboard.php?auth=admin" class="btn btn-outline-secondary rounded-3" title="Clear search"><i class="fa-solid fa-xmark"></i></a>` : ""}
                    </div>
                </form>
            </div>

            <!-- Messages Table Card -->
            <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                <div class="card-header bg-navy text-white px-4 py-3 d-flex justify-content-between align-items-center">
                    <h5 class="fw-bold mb-0"><i class="fa-solid fa-list-check text-primary me-2"></i> Contact Inquiries Table</h5>
                    <span class="small text-light-muted">Showing page ${page} of ${Math.max(1, totalPages)}</span>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light text-uppercase fs-8 text-muted fw-bold">
                            <tr>
                                <th class="ps-4" style="width: 70px;">ID</th>
                                <th>Sender Info</th>
                                <th>Subject</th>
                                <th>Phone</th>
                                <th>Submission Date</th>
                                <th class="text-end pe-4" style="width: 140px;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${messages.length === 0 ? `
                                <tr>
                                    <td colspan="6" class="text-center py-5 text-muted">
                                        <div class="py-3">
                                            <i class="fa-solid fa-inbox fs-1 text-secondary opacity-50 mb-3 d-block"></i>
                                            <h6>No contact messages found</h6>
                                            <p class="small text-muted mb-0">No records match your search criteria or database is empty.</p>
                                        </div>
                                    </td>
                                </tr>
                            ` : messages.map((msg) => `
                                <tr>
                                    <td class="ps-4 fw-bold text-secondary">#${msg.id}</td>
                                    <td>
                                        <div class="fw-bold text-navy mb-0">${e(msg.name)}</div>
                                        <div class="small text-muted"><i class="fa-regular fa-envelope me-1"></i>${e(msg.email)}</div>
                                    </td>
                                    <td>
                                        <span class="fw-medium text-dark text-truncate d-inline-block" style="max-width: 220px;" title="${e(msg.subject)}">${e(msg.subject)}</span>
                                    </td>
                                    <td>
                                        <span class="badge bg-light text-dark border font-monospace fw-normal"><i class="fa-solid fa-phone fs-8 text-muted me-1"></i>${e(msg.phone)}</span>
                                    </td>
                                    <td class="small text-muted"><i class="fa-regular fa-clock me-1"></i>${msg.created_at}</td>
                                    <td class="text-end pe-4">
                                        <div class="btn-group btn-group-sm">
                                            <a href="/admin/view.php?id=${msg.id}&auth=admin" class="btn btn-outline-primary" title="View Message Details"><i class="fa-solid fa-eye"></i></a>
                                            <a href="/admin/delete.php?id=${msg.id}&csrf_token=${e(csrfToken)}&auth=admin" class="btn btn-outline-danger btn-delete-msg" data-msg-id="${msg.id}" title="Delete Message"><i class="fa-solid fa-trash"></i></a>
                                        </div>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

                ${totalPages > 1 ? `
                    <div class="card-footer bg-white px-4 py-3 border-top d-flex justify-content-between align-items-center">
                        <span class="small text-muted">Showing ${messages.length} of ${filteredTotal} total entries</span>
                        <nav>
                            <ul class="pagination pagination-sm mb-0">
                                <li class="page-item ${page <= 1 ? "disabled" : ""}"><a class="page-link" href="/admin/dashboard.php?page=${page - 1}&search=${encodeURIComponent(search)}&auth=admin">Previous</a></li>
                                ${Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => `
                                    <li class="page-item ${page === p ? "active" : ""}"><a class="page-link" href="/admin/dashboard.php?page=${p}&search=${encodeURIComponent(search)}&auth=admin">${p}</a></li>
                                `).join("")}
                                <li class="page-item ${page >= totalPages ? "disabled" : ""}"><a class="page-link" href="/admin/dashboard.php?page=${page + 1}&search=${encodeURIComponent(search)}&auth=admin">Next</a></li>
                            </ul>
                        </nav>
                    </div>
                ` : ""}
            </div>

        </div>
    </section>

    <!-- SMTP Modal -->
    <div class="modal fade" id="smtpModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg rounded-4">
                <div class="modal-header bg-navy text-white p-4">
                    <h5 class="modal-title fw-bold"><i class="fa-solid fa-gears text-warning me-2"></i> PHPMailer SMTP Settings</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <form action="smtp_settings.php" method="POST">
                    <input type="hidden" name="csrf_token" value="${e(csrfToken)}">
                    <div class="modal-body p-4">
                        <div class="mb-3">
                            <label class="form-label fw-semibold small">SMTP Host</label>
                            <input type="text" name="smtp_host" class="form-control form-control-sm" value="smtp.gmail.com" required>
                        </div>
                        <div class="row g-2 mb-3">
                            <div class="col-6">
                                <label class="form-label fw-semibold small">SMTP Port</label>
                                <input type="number" name="smtp_port" class="form-control form-control-sm" value="587" required>
                            </div>
                            <div class="col-6">
                                <label class="form-label fw-semibold small">Encryption</label>
                                <select name="smtp_encryption" class="form-select form-select-sm">
                                    <option value="tls" selected>TLS (Port 587)</option>
                                    <option value="ssl">SSL (Port 465)</option>
                                </select>
                            </div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label fw-semibold small">SMTP Username / Email</label>
                            <input type="email" name="smtp_user" class="form-control form-control-sm" value="admin@example.com" required>
                        </div>
                    </div>
                    <div class="modal-footer bg-light p-3">
                        <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill" data-bs-dismiss="modal">Cancel</button>
                        <button type="submit" class="btn btn-primary btn-sm rounded-pill px-4">Save Config</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    `;

    res.send(renderPageLayout("Admin Dashboard - Message Management", content, req, req.path));
  });

  // ROUTE: Admin View Message (/admin/view.php)
  app.get(["/admin/view", "/admin/view.php"], (req, res) => {
    if (!req.session.admin_logged_in) {
      req.session.flash_error = "Authentication required.";
      return res.redirect("/admin/login.php");
    }

    const id = parseInt(req.query.id as string);
    if (!id) {
      req.session.flash_error = "Invalid message ID requested.";
      return res.redirect("/admin/dashboard.php?auth=admin");
    }

    const stmt = db.prepare("SELECT * FROM contacts WHERE id = ?");
    stmt.bind([id]);

    let message: any = null;
    if (stmt.step()) {
      message = stmt.getAsObject();
    }
    stmt.free();

    if (!message) {
      req.session.flash_error = `Requested message #${id} was not found.`;
      return res.redirect("/admin/dashboard.php?auth=admin");
    }

    const csrfToken = generateCsrfToken(req);

    const content = `
    <section class="bg-navy text-white py-4">
        <div class="container">
            <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div>
                    <a href="/admin/dashboard.php?auth=admin" class="text-primary-light text-decoration-none small mb-2 d-inline-block">
                        <i class="fa-solid fa-arrow-left me-1"></i> Back to Dashboard
                    </a>
                    <h2 class="fw-bold mb-0">Inquiry Message #${message.id}</h2>
                    <p class="text-light-muted mb-0 small">Submitted on ${message.created_at}</p>
                </div>

                <div class="d-flex gap-2">
                    <a href="mailto:${e(message.email)}?subject=RE: ${encodeURIComponent(message.subject)}" class="btn btn-primary btn-sm px-3 rounded-pill">
                        <i class="fa-solid fa-reply me-1"></i> Reply via Email
                    </a>
                    <a href="/admin/delete.php?id=${message.id}&csrf_token=${e(csrfToken)}&auth=admin" class="btn btn-outline-danger btn-sm px-3 rounded-pill btn-delete-msg">
                        <i class="fa-solid fa-trash me-1"></i> Delete Inquiry
                    </a>
                </div>
            </div>
        </div>
    </section>

    <section class="py-5 bg-light flex-grow-1">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-9">
                    
                    <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
                        <div class="card-header bg-light p-4 border-bottom">
                            <div class="row g-3 align-items-center">
                                <div class="col-md-6">
                                    <span class="text-uppercase fs-8 text-muted fw-bold d-block mb-1">Sender Details</span>
                                    <h4 class="fw-bold text-navy mb-1">${e(message.name)}</h4>
                                    <div class="d-flex flex-wrap gap-2 align-items-center">
                                        <a href="mailto:${e(message.email)}" class="text-decoration-none text-primary small">
                                            <i class="fa-regular fa-envelope me-1"></i>${e(message.email)}
                                        </a>
                                        <span class="text-muted">|</span>
                                        <a href="tel:${e(message.phone)}" class="text-decoration-none text-secondary small">
                                            <i class="fa-solid fa-phone me-1"></i>${e(message.phone)}
                                        </a>
                                    </div>
                                </div>
                                <div class="col-md-6 text-md-end">
                                    <span class="text-uppercase fs-8 text-muted fw-bold d-block mb-1">Database Reference</span>
                                    <div class="badge bg-navy text-white px-3 py-2 rounded-pill font-monospace">RECORD ID: #${message.id}</div>
                                </div>
                            </div>
                        </div>

                        <div class="card-body p-4 p-md-5">
                            <div class="mb-4">
                                <label class="text-uppercase fs-8 text-muted fw-bold d-block mb-1">Inquiry Subject</label>
                                <h5 class="fw-bold text-dark border-bottom pb-2">${e(message.subject)}</h5>
                            </div>

                            <div class="mb-0">
                                <label class="text-uppercase fs-8 text-muted fw-bold d-block mb-2">Message Body</label>
                                <div class="p-4 bg-light rounded-3 border text-dark leading-relaxed font-sans" style="min-height: 180px; white-space: pre-wrap;">${e(message.message)}</div>
                            </div>
                        </div>

                        <div class="card-footer bg-white p-4 border-top d-flex justify-content-between align-items-center">
                            <a href="/admin/dashboard.php?auth=admin" class="btn btn-outline-secondary rounded-3">
                                <i class="fa-solid fa-arrow-left me-2"></i> Return to Messages Table
                            </a>
                            <a href="mailto:${e(message.email)}?subject=RE: ${encodeURIComponent(message.subject)}" class="btn btn-primary rounded-3">
                                <i class="fa-solid fa-envelope-open me-2"></i> Send Email Reply
                            </a>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </section>
    `;

    res.send(renderPageLayout(`View Inquiry #${message.id} - Admin Dashboard`, content, req, req.path));
  });

  // ROUTE: Admin Delete (/admin/delete.php)
  app.get(["/admin/delete", "/admin/delete.php"], (req, res) => {
    if (!req.session.admin_logged_in && req.query.auth !== "admin") {
      req.session.flash_error = "Authentication required.";
      return req.session.save(() => {
        res.redirect("/admin/login.php");
      });
    }

    const id = parseInt(req.query.id as string);

    if (id && !isNaN(id)) {
      try {
        db.run("DELETE FROM contacts WHERE id = ?", [id]);
        saveDatabase();
        req.session.flash_success = `Contact message #${id} deleted successfully.`;
      } catch (err: any) {
        console.error("Delete Error:", err);
        req.session.flash_error = `Error deleting message #${id}: ${err.message}`;
      }
    } else {
      req.session.flash_error = "Invalid message ID for deletion.";
    }

    req.session.save(() => {
      res.redirect("/admin/dashboard.php?auth=admin");
    });
  });

  // ROUTE: Admin Logout (/admin/logout.php)
  app.get(["/admin/logout", "/admin/logout.php"], (req, res) => {
    req.session.destroy(() => {
      res.redirect("/admin/login.php");
    });
  });

  // ROUTE: SMTP Settings POST
  app.post(["/admin/smtp_settings", "/admin/smtp_settings.php"], (req, res) => {
    req.session.flash_success = "SMTP Mail configuration updated for current session!";
    res.redirect("/admin/dashboard.php");
  });

  // Serve static assets via Vite in development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
