<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

use App\Config;
use App\Database;

Config::load(dirname(__DIR__));

$username = $argv[1] ?? 'admin';
$email = $argv[2] ?? 'admin@example.com';
$password = $argv[3] ?? bin2hex(random_bytes(8));
$apiKey = bin2hex(random_bytes(32));
$hash = password_hash($password, PASSWORD_BCRYPT);

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare(
        'INSERT INTO users (username, email, password_hash, api_key)
         VALUES (:username, :email, :password_hash, :api_key)
         ON DUPLICATE KEY UPDATE email = VALUES(email), password_hash = VALUES(password_hash), api_key = VALUES(api_key)'
    );
    $stmt->execute([
        ':username' => $username,
        ':email' => $email,
        ':password_hash' => $hash,
        ':api_key' => $apiKey,
    ]);

    echo 'Admin user ready.' . PHP_EOL;
    echo 'Username: ' . $username . PHP_EOL;
    echo 'Password: ' . $password . PHP_EOL;
    echo 'API key: ' . $apiKey . PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, 'Seed failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
