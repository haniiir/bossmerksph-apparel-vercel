BOSSMERKSPH APPAREL - PHP + MYSQL SETUP

Recommended stack for this school requirement:
- XAMPP
- PHP 8+
- MySQL / MariaDB
- phpMyAdmin

Steps:
1. Copy the whole bossmerksph_apparel folder to C:\xampp\htdocs\
2. Open XAMPP Control Panel.
3. Start Apache and MySQL.
4. Open phpMyAdmin.
5. Import php/schema.sql
6. Visit this once to populate sample users:
   http://localhost/bossmerksph_apparel/php/seed_users.php
7. Open index page:

   http://localhost/bossmerksph_apparel/index.html

Demo accounts:
- adminboss / Admin123!
- clientdemo / Client123!

Important:
- db.php uses root with blank password by default, which is common for XAMPP.
- If your MySQL has a password, edit php/db.php.
- The PHP version uses password_hash() and password_verify(). Do not store real passwords as plain text.
- Email verification code is generated but not actually sent. To send real email, use PHPMailer or an SMTP service.

UPDATED VISUAL VERSION:
This package now includes the integrated Bossmerksph Apparel dark/light website design.
Important files:
- ../index.html
- ../css/styles.css
- ../js/main.js
- ../assets/brand-logo.png
- ../assets/brand-cover-dark.png
- ../assets/brand-cover-light.png
- ../assets/sample-basketball-jersey.png
- ../assets/product-*.png

For the real database requirement, use the PHP files in this folder.
For visual frontend testing, open ../index.html.
