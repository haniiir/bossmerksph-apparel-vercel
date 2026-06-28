<?php
require 'db.php';

$users = [
    ['Bossmerksph Admin', '0951-177-9005', 'adminboss', 'admin@bossmerksph.com', 'Admin123!', 'admin', 1],
    ['Demo Client', '0917-000-0000', 'clientdemo', 'client@example.com', 'Client123!', 'customer', 1],
];

$stmt = $pdo->prepare("INSERT IGNORE INTO users (full_name, phone, username, email, password_hash, role, email_verified) VALUES (?, ?, ?, ?, ?, ?, ?)");

foreach ($users as $user) {
    [$fullName, $phone, $username, $email, $plainPassword, $role, $verified] = $user;
    $stmt->execute([
        $fullName,
        $phone,
        $username,
        $email,
        password_hash($plainPassword, PASSWORD_DEFAULT),
        $role,
        $verified
    ]);
}

echo 'Seed users inserted. Demo accounts: adminboss / Admin123! and clientdemo / Client123!';
?>
