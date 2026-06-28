<?php
require 'db.php';
$message = '';
$messageType = '';

function valid_username($username) {
    return preg_match('/^[a-zA-Z0-9_]{4,20}$/', $username);
}

function strong_password($password) {
    return strlen($password) >= 8 &&
        preg_match('/[A-Z]/', $password) &&
        preg_match('/[a-z]/', $password) &&
        preg_match('/\d/', $password) &&
        preg_match('/[^A-Za-z0-9]/', $password);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullName = trim($_POST['full_name'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $username = trim($_POST['username'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';

    if (strlen($fullName) < 2) {
        $message = 'Please enter your full name or business/contact name.';
        $messageType = 'error';
    } elseif (!valid_username($username)) {
        $message = 'Username must be 4–20 characters. Use letters, numbers, or underscore only.';
        $messageType = 'error';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = 'Please enter a valid email address.';
        $messageType = 'error';
    } elseif (!strong_password($password)) {
        $message = 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.';
        $messageType = 'error';
    } elseif ($password !== $confirmPassword) {
        $message = 'Password and confirm password do not match.';
        $messageType = 'error';
    } else {
        $check = $pdo->prepare('SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1');
        $check->execute([$username, $email]);

        if ($check->fetch()) {
            $message = 'Username or email is already registered.';
            $messageType = 'error';
        } else {
            $verificationCode = strval(random_int(100000, 999999));
            $stmt = $pdo->prepare('INSERT INTO users (full_name, phone, username, email, password_hash, verification_code) VALUES (?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                $fullName,
                $phone,
                $username,
                $email,
                password_hash($password, PASSWORD_DEFAULT),
                $verificationCode
            ]);

            $message = 'Account created successfully. Verification code generated: ' . htmlspecialchars($verificationCode) . '. In production, send this code by email.';
            $messageType = 'success';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Create Account | Bossmerksph Apparel</title>
  <link rel="stylesheet" href="../css/styles.css" />
</head>
<body class="auth-page">
  <button class="theme-toggle auth-theme" type="button" data-theme-toggle aria-label="Switch theme"><span>☼</span><i></i><span>☾</span></button>
  
  <main class="auth-shell">
     <section class="auth-side">
      <a class="brand-lockup" href="../index.html">
        <img class="brand-mark" src="../assets/brand-logo.png" alt="Bossmerksph Apparel bulldog logo" />
        <span class="brand-type">Bossmerksph <small>Apparel</small></span>
      </a>
      <div class="auth-copy">
        <h1>Start your custom apparel order.</h1>
        <p>Create an account to request mockups, save design briefs, receive quotations, and track sublimation orders.</p>
      </div>
    </section>

    <section class="auth-card">
      <h2>Create Account</h2>
      <p>Use valid details so Bossmerksph Apparel can contact you about your design, quotation, and order status.</p>
      <?php if ($message): ?><div class="form-message <?= $messageType ?> show"><?= $message ?></div><?php endif; ?>
      <div id="formMessage" class="form-message"></div>

      <form id="registerForm" method="POST">
        <div class="form-group">
          <label class="form-label" for="fullName">Full name / business name</label>
          <input class="input" id="fullName" name="fullName" type="text" autocomplete="name" placeholder="Juan Dela Cruz" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="phone">Contact number <span class="hint">Optional but recommended</span></label>
          <input class="input" id="phone" name="phone" type="tel" autocomplete="tel" placeholder="09XX-XXX-XXXX" />
        </div>

        <div class="form-group">
          <label class="form-label" for="username">Username <span class="hint">4–20 chars</span></label>
          <input class="input" id="username" name="username" type="text" autocomplete="username" placeholder="clientname_24" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="email">Email address</label>
          <input class="input" id="email" name="email" type="email" autocomplete="email" placeholder="client@email.com" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="password">Password</label>
          <input class="input" id="password" name="password" type="password" autocomplete="new-password" placeholder="Create a strong password" required />
          <div class="password-rules" aria-label="Password requirements">
            <span data-rule="length">• At least 8 characters</span>
            <span data-rule="uppercase">• At least 1 uppercase letter</span>
            <span data-rule="lowercase">• At least 1 lowercase letter</span>
            <span data-rule="number">• At least 1 number</span>
            <span data-rule="special">• At least 1 special character</span>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="confirmPassword">Confirm password</label>
          <input class="input" id="confirmPassword" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Re-type password" required />
        </div>

        <label class="check-row">
          <input type="checkbox" name="agree" />
          <span>I agree that my information will be used for account creation, quotation, design communication, and order processing.</span>
        </label>

        <button class="btn btn-solid full" type="submit">Register</button>
      </form>

      <p class="auth-switch">Already have an account? <a href="login.php">Login here</a></p>
    </section>
  </main>
  <script src="../js/main.js"></script>
</body>
</html>
