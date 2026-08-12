<?php
/**
 * Contact Form with Mail Function and Database Storage Using PHP and MySQL
 * File: about.php
 * Description: About Project, System Documentation & Technical Overview
 */

require_once 'config.php';
$pageTitle = "About Project - Technical Documentation";
require_once 'includes/header.php';
?>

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
            
            <!-- Left Column: Detailed Documentation -->
            <div class="col-lg-8">
                
                <!-- Card 1: Purpose & Background -->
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

                <!-- Card 2: Existing vs Proposed System -->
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

                <!-- Card 3: Modules Description -->
                <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                    <h3 class="fw-bold text-navy mb-3">
                        <i class="fa-solid fa-cubes text-warning me-2"></i> System Modules
                    </h3>
                    
                    <div class="accordion accordion-flush" id="modulesAccordion">
                        <div class="accordion-item border-bottom">
                            <h2 class="accordion-header">
                                <button class="accordion-button fw-bold text-navy" type="button" data-bs-toggle="collapse" data-bs-target="#mod1">
                                    1. User Contact & Validation Module
                                </button>
                            </h2>
                            <div id="mod1" class="accordion-collapse collapse show" data-bs-parent="#modulesAccordion">
                                <div class="accordion-body text-secondary small">
                                    Captures Full Name, Email, Phone Number, Subject, and Message. Implements client-side JavaScript regex validation alongside server-side PHP sanitization and CSRF token verification.
                                </div>
                            </div>
                        </div>

                        <div class="accordion-item border-bottom">
                            <h2 class="accordion-header">
                                <button class="accordion-button collapsed fw-bold text-navy" type="button" data-bs-toggle="collapse" data-bs-target="#mod2">
                                    2. Database Storage Module (MySQL / PDO)
                                </button>
                            </h2>
                            <div id="mod2" class="accordion-collapse collapse" data-bs-parent="#modulesAccordion">
                                <div class="accordion-body text-secondary small">
                                    Connects securely to <code>contact_db</code> using PHP Data Objects (PDO). Executes <code>INSERT INTO contacts</code> with bound parameters to prevent SQL injection.
                                </div>
                            </div>
                        </div>

                        <div class="accordion-item border-bottom">
                            <h2 class="accordion-header">
                                <button class="accordion-button collapsed fw-bold text-navy" type="button" data-bs-toggle="collapse" data-bs-target="#mod3">
                                    3. PHPMailer SMTP Dispatch Module
                                </button>
                            </h2>
                            <div id="mod3" class="accordion-collapse collapse" data-bs-parent="#modulesAccordion">
                                <div class="accordion-body text-secondary small">
                                    Formulates structured HTML email containing submission details and dispatches it through configured SMTP credentials. Fallback logic ensures message storage even if SMTP service is unreachable.
                                </div>
                            </div>
                        </div>

                        <div class="accordion-item">
                            <h2 class="accordion-header">
                                <button class="accordion-button collapsed fw-bold text-navy" type="button" data-bs-toggle="collapse" data-bs-target="#mod4">
                                    4. Administrative Portal & Dashboard Module
                                </button>
                            </h2>
                            <div id="mod4" class="accordion-collapse collapse" data-bs-parent="#modulesAccordion">
                                <div class="accordion-body text-secondary small">
                                    Authenticated portal using BCrypt password verification (<code>password_verify()</code>) and PHP sessions. Features total message counters, today's messages, keyword search, pagination, full message view, and deletion.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <!-- Right Column: Tech Specs & Info -->
            <div class="col-lg-4">
                
                <!-- Tech Stack Card -->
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
                        <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                            <span><i class="fa-brands fa-js text-warning me-2"></i> Scripting</span>
                            <span class="badge bg-secondary rounded-pill">JavaScript (ES6+)</span>
                        </li>
                        <li class="list-group-item d-flex justify-content-between align-items-center py-2 px-0">
                            <span><i class="fa-solid fa-plug me-2 text-info"></i> DB Extension</span>
                            <span class="badge bg-info text-dark rounded-pill">PDO_MYSQL</span>
                        </li>
                    </ul>
                </div>

                <!-- Hardware & Software Requirements -->
                <div class="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                    <h5 class="fw-bold text-navy mb-3"><i class="fa-solid fa-laptop-code text-info me-2"></i> System Requirements</h5>
                    
                    <h6 class="fw-bold text-dark small mb-2">Software Requirements:</h6>
                    <ul class="small text-muted ps-3 mb-3">
                        <li>Operating System: Windows / Linux / macOS / Replit</li>
                        <li>Web Server: Apache 2.4+ / Nginx</li>
                        <li>PHP Version: PHP 8.0 or higher</li>
                        <li>Database: MySQL 5.7+ / MariaDB 10.3+</li>
                        <li>Browser: Chrome, Firefox, Edge, Safari</li>
                    </ul>

                    <h6 class="fw-bold text-dark small mb-2">Hardware Requirements:</h6>
                    <ul class="small text-muted ps-3 mb-0">
                        <li>Processor: Intel Core i3 or equivalent</li>
                        <li>RAM: 4 GB Minimum</li>
                        <li>Storage: 100 MB available disk space</li>
                    </ul>
                </div>

                <!-- Admin Login Action -->
                <div class="mt-3">
                    <a href="admin/login.php" class="btn btn-primary btn-sm w-100 rounded-pill">
                        Launch Admin Login <i class="fa-solid fa-arrow-right ms-1"></i>
                    </a>
                </div>

            </div>

        </div>
    </div>
</section>

<?php require_once 'includes/footer.php'; ?>
