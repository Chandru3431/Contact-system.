<?php
/**
 * Contact Form with Mail Function and Database Storage Using PHP and MySQL
 * File: contact.php
 * Description: User Contact Form Interface
 */

require_once 'config.php';
$pageTitle = "Contact Us - Send Message";

// Retrieve flash messages or old input values from session
$flash_errors = $_SESSION['flash_errors'] ?? [];
$flash_success = $_SESSION['flash_success'] ?? '';
$old_input = $_SESSION['old_input'] ?? [];

// Clear session flash data after loading
unset($_SESSION['flash_errors'], $_SESSION['flash_success'], $_SESSION['old_input']);

$csrf_token = generate_csrf_token();
require_once 'includes/header.php';
?>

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

<!-- Form Section -->
<section class="py-5">
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-lg-8">
                
                <!-- Display Success Alert -->
                <?php if (!empty($flash_success)): ?>
                    <div class="alert alert-success alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4 d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-circle-check fs-3 text-success me-3"></i>
                        <div>
                            <h6 class="alert-heading fw-bold mb-1">Success!</h6>
                            <p class="mb-0 small"><?php echo e($flash_success); ?></p>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                <?php endif; ?>

                <!-- Display Validation Error List -->
                <?php if (!empty($flash_errors)): ?>
                    <div class="alert alert-danger alert-dismissible fade show shadow-sm rounded-3 p-3 mb-4" role="alert">
                        <div class="d-flex align-items-center mb-2">
                            <i class="fa-solid fa-triangle-exclamation fs-4 text-danger me-2"></i>
                            <h6 class="alert-heading fw-bold mb-0">Please fix the following validation errors:</h6>
                        </div>
                        <ul class="mb-0 small ps-4">
                            <?php foreach ($flash_errors as $error): ?>
                                <li><?php echo e($error); ?></li>
                            <?php endforeach; ?>
                        </ul>
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                <?php endif; ?>

                <!-- Contact Form Card -->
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
                            
                            <!-- Hidden CSRF Token -->
                            <input type="hidden" name="csrf_token" value="<?php echo e($csrf_token); ?>">

                            <div class="row g-3">
                                
                                <!-- Full Name -->
                                <div class="col-md-6">
                                    <label for="name" class="form-label fw-semibold text-dark">
                                        Full Name <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-user"></i></span>
                                        <input type="text" 
                                               class="form-control border-start-0 ps-0" 
                                               id="name" 
                                               name="name" 
                                               placeholder="e.g. Rahul Sharma" 
                                               value="<?php echo e($old_input['name'] ?? ''); ?>" 
                                               required 
                                               minlength="2" 
                                               maxlength="100">
                                    </div>
                                    <div class="invalid-feedback" id="nameError">Please enter a valid full name (minimum 2 characters).</div>
                                </div>

                                <!-- Email Address -->
                                <div class="col-md-6">
                                    <label for="email" class="form-label fw-semibold text-dark">
                                        Email Address <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-envelope"></i></span>
                                        <input type="email" 
                                               class="form-control border-start-0 ps-0" 
                                               id="email" 
                                               name="email" 
                                               placeholder="e.g. rahul@example.com" 
                                               value="<?php echo e($old_input['email'] ?? ''); ?>" 
                                               required>
                                    </div>
                                    <div class="invalid-feedback" id="emailError">Please enter a valid email address (e.g. name@domain.com).</div>
                                </div>

                                <!-- Phone Number -->
                                <div class="col-md-6">
                                    <label for="phone" class="form-label fw-semibold text-dark">
                                        Phone Number <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-phone"></i></span>
                                        <input type="tel" 
                                               class="form-control border-start-0 ps-0" 
                                               id="phone" 
                                               name="phone" 
                                               placeholder="e.g. 9876543210" 
                                               value="<?php echo e($old_input['phone'] ?? ''); ?>" 
                                               required 
                                               pattern="[0-9+\-\s()]{7,15}">
                                    </div>
                                    <div class="invalid-feedback" id="phoneError">Please enter a valid phone number (7 to 15 digits).</div>
                                </div>

                                <!-- Subject -->
                                <div class="col-md-6">
                                    <label for="subject" class="form-label fw-semibold text-dark">
                                        Inquiry Subject <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group">
                                        <span class="input-group-text bg-light border-end-0 text-muted"><i class="fa-solid fa-heading"></i></span>
                                        <input type="text" 
                                               class="form-control border-start-0 ps-0" 
                                               id="subject" 
                                               name="subject" 
                                               placeholder="e.g. Project Query / Feedback" 
                                               value="<?php echo e($old_input['subject'] ?? ''); ?>" 
                                               required 
                                               minlength="3" 
                                               maxlength="150">
                                    </div>
                                    <div class="invalid-feedback" id="subjectError">Please enter a subject (minimum 3 characters).</div>
                                </div>

                                <!-- Message -->
                                <div class="col-12">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label for="message" class="form-label fw-semibold text-dark mb-0">
                                            Message Content <span class="text-danger">*</span>
                                        </label>
                                        <span class="small text-muted" id="charCounter">0 / 1000 characters</span>
                                    </div>
                                    <textarea class="form-control" 
                                              id="message" 
                                              name="message" 
                                              rows="5" 
                                              placeholder="Write your detailed message or feedback here..." 
                                              required 
                                              minlength="10" 
                                              maxlength="1000"><?php echo e($old_input['message'] ?? ''); ?></textarea>
                                    <div class="invalid-feedback" id="messageError">Message must contain at least 10 characters.</div>
                                </div>

                                <!-- Buttons Row -->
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

<?php require_once 'includes/footer.php'; ?>
