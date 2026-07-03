<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

use App\Config;
use App\Database;

Config::load(dirname(__DIR__));

$username = $argv[1] ?? 'admin';
$password = $argv[2] ?? 'admin';

try {
    $pdo = Database::getConnection();
    $stmt = $pdo->prepare('SELECT username, password_hash, api_key FROM users WHERE username = :username LIMIT 1');
    $stmt->execute([':username' => $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        fwrite(STDERR, "Login check failed for user '{$username}'." . PHP_EOL);
        exit(1);
    }

    echo "Login check passed for user '{$username}'." . PHP_EOL;
    echo 'API key: ' . $user['api_key'] . PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, 'Login check failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
