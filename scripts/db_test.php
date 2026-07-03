<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

use App\Config;
use App\Database;

Config::load(dirname(__DIR__));

try {
    $pdo = Database::getConnection();
    $row = $pdo->query('SELECT VERSION() AS version')->fetch();
    echo 'Connected to MySQL version: ' . $row['version'] . PHP_EOL;

    $stmt = $pdo->query('SHOW COLUMNS FROM files');
    echo "files table columns:" . PHP_EOL;
    foreach ($stmt->fetchAll() as $column) {
        echo '- ' . $column['Field'] . ' (' . $column['Type'] . ')' . PHP_EOL;
    }
} catch (Throwable $e) {
    fwrite(STDERR, 'DB connection failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
