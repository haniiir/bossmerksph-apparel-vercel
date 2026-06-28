<?php
session_start();
require 'db.php';

if (!isset($_SESSION['user_id'])) {
    header('Location: login.php');
    exit;
}

$users = $pdo->query('SELECT id, full_name, username, email, role, email_verified, created_at FROM users ORDER BY id DESC')->fetchAll();
$requests = $pdo->prepare('SELECT dr.*, p.product_name, f.fabric_name FROM design_requests dr LEFT JOIN products p ON dr.product_id = p.id LEFT JOIN fabrics f ON dr.fabric_id = f.id WHERE dr.user_id = ? ORDER BY dr.created_at DESC');
$requests->execute([$_SESSION['user_id']]);
$designRequests = $requests->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PHP Dashboard | Bossmerksph Apparel</title>
  <link rel="stylesheet" href="../css/styles.css" />
</head>
<body class="dashboard-page">
  <main class="dashboard-layout">
    <aside class="sidebar">
      <a class="brand-lockup" href="../index.html"><img class="brand-mark" src="../assets/brand-logo.png" alt="Bossmerksph Apparel bulldog logo" /><span class="brand-type">Bossmerksph <small>Apparel</small></span></a>
      <nav><a class="active" href="#">▦ Overview</a><a href="register.php">＋ Add User</a><a href="logout.php">↪ Logout</a></nav>
    </aside>
    <section class="dashboard-main">
      <div class="dash-top"><div><span class="eyebrow">Logged in as <?= htmlspecialchars($_SESSION['full_name']) ?></span><h1>Database Dashboard</h1></div><a class="btn btn-solid" href="logout.php">Logout</a></div>
      <div class="dash-grid">
        <article class="dash-card"><strong><?= count($users) ?></strong><span>Registered users</span></article>
        <article class="dash-card"><strong><?= count($designRequests) ?></strong><span>Your design requests</span></article>
        <article class="dash-card"><strong><?= htmlspecialchars($_SESSION['role']) ?></strong><span>Account role</span></article>
      </div>
      <section class="section">
        <div class="section-head"><h2>Users Table</h2><p>This proves the registration database is populated and readable.</p></div>
        <div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Email</th><th>Created</th></tr></thead><tbody>
        <?php foreach ($users as $user): ?>
          <tr><td><?= $user['id'] ?></td><td><?= htmlspecialchars($user['full_name']) ?></td><td><?= htmlspecialchars($user['username']) ?></td><td><?= htmlspecialchars($user['email']) ?></td><td><?= htmlspecialchars($user['role']) ?></td><td><span class="status-pill"><?= $user['email_verified'] ? 'Verified' : 'Pending' ?></span></td><td><?= htmlspecialchars($user['created_at']) ?></td></tr>
        <?php endforeach; ?>
        </tbody></table></div>
      </section>
    </section>
  </main>
  <script src="../js/main.js"></script> 
</body>
</html>
