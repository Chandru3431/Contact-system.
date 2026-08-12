<?php
/**
 * Contact Form with Mail Function and Database Storage Using PHP and MySQL
 * File: index.php
 * Description: Project Home Page
 */

require_once 'config.php';
$pageTitle = "Home - Contact Form & Mail System";
require_once 'includes/header.php';
?>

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

<!-- Call To Action -->
<section class="bg-navy-dark text-white py-5 border-top border-secondary border-opacity-25">
    <div class="container text-center py-4">
        <h3 class="fw-bold mb-3">Ready to Test the System?</h3>
        <p class="text-light-muted mb-4 max-w-xl mx-auto">
            Submit a message through the contact form or log into the administrative portal to manage incoming inquiries.
        </p>
        <div class="d-flex justify-content-center gap-3">
            <a href="contact.php" class="btn btn-primary px-4 py-2.5 rounded-pill shadow-sm">
                <i class="fa-solid fa-paper-plane me-2"></i> Go to Contact Form
            </a>
            <a href="admin/login.php" class="btn btn-outline-light px-4 py-2.5 rounded-pill">
                <i class="fa-solid fa-right-to-bracket me-2"></i> Admin Portal
            </a>
        </div>
    </div>
</section>

<?php require_once 'includes/footer.php'; ?>
