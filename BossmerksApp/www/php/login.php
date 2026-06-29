<?php
session_start();
require 'db.php';
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = strtolower(trim($_POST['identifier'] ?? ''));
    $password = $_POST['password'] ?? '';

    $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1');
    $stmt->execute([$identifier, $identifier]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['full_name'] = $user['full_name'];
        $_SESSION['role'] = $user['role'];
        header('Location: dashboard.php');
        exit;
    } else {
        $message = 'Invalid username/email or password.';
    }
}
?>
<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Login | Bossmerksph Apparel</title>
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
        <h1>Login and manage your orders.</h1>
        <p>Access your dashboard, submitted design briefs, mockup requests, quotation records, and production updates.</p>
      </div>
    </section>

    <section class="auth-card">
      <h2>Welcome Back</h2>
      <p>Use your registered username or email address with your password.</p>
      <?php if ($message): ?><div class="form-message error show"><?= htmlspecialchars($message) ?></div><?php endif; ?>
      <div id="formMessage" class="form-message"></div>

      <form id="loginForm" method="POST">
        <div class="form-group">
          <label class="form-label" for="identifier">Username or email</label>
          <input class="input" id="identifier" name="identifier" type="text" autocomplete="username" placeholder="clientdemo or client@example.com" required />
        </div>

        <div class="form-group">
          <label class="form-label" for="password">Password</label>
          <input class="input" id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required />
        </div>

        <label class="check-row">
          <input type="checkbox" name="remember" />
          <span>Remember this device</span>
        </label>

        <button class="btn btn-solid full" type="submit">Login</button>
      </form>

      <p class="auth-switch">Demo login: <strong>clientdemo</strong> / <strong>Client123!</strong></p>
      <p class="auth-switch">No account yet? <a href="register.php">Create one</a></p>
    </section>
  </main>
  <script src="../js/main.js"></script>
</body>
</html>
