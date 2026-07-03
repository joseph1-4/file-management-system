<?php
declare(strict_types=1);
namespace App;

use PDO;

class Database {
    private static $pdo = null;

    public static function getConnection(): PDO {
        if (self::$pdo === null) {
            $host = Config::string('DB_HOST', 'localhost');
            $port = Config::string('DB_PORT', '3306');
            $db   = Config::string('DB_DATABASE', 'file_management');
            $user = Config::string('DB_USERNAME', 'root');
            $pass = Config::string('DB_PASSWORD', '');
            $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
            self::$pdo = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        }
        return self::$pdo;
    }
}
