<?php
declare(strict_types=1);

namespace App;

use PDO;
use Throwable;

class Database
{
    private static ?PDO $pdo = null;

    public static function getConnection(): PDO
    {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        $driver = strtolower(Config::string('DB_CONNECTION', 'mysql'));
        $rootPath = dirname(__DIR__);

        try {
            if ($driver === 'sqlite') {
                $dbPath = Config::string('DB_PATH', $rootPath . '/storage/database.sqlite');
                self::$pdo = self::createConnection('sqlite:' . $dbPath, null, null);
            } else {
                $dsn = self::buildMysqlDsn();
                self::$pdo = self::createConnection($dsn, Config::string('DB_USERNAME', 'root'), Config::string('DB_PASSWORD', ''));
            }
        } catch (Throwable $e) {
            $dbPath = Config::string('DB_PATH', $rootPath . '/storage/database.sqlite');
            self::$pdo = self::createConnection('sqlite:' . $dbPath, null, null);
        }

        self::initializeSchema(self::$pdo);
        self::seedAdminUser(self::$pdo);

        return self::$pdo;
    }

    private static function buildMysqlDsn(): string
    {
        $host = Config::string('DB_HOST', 'localhost');
        $port = Config::string('DB_PORT', '3306');
        $db = Config::string('DB_DATABASE', 'file_management');

        return "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
    }

    private static function createConnection(string $dsn, ?string $username, ?string $password): PDO
    {
        if (str_starts_with($dsn, 'sqlite:')) {
            $dbPath = substr($dsn, 7);
            $directory = dirname($dbPath);
            if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
                throw new \RuntimeException('Unable to create database directory: ' . $directory);
            }
        }

        return new PDO($dsn, $username, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }

    private static function initializeSchema(PDO $pdo): void
    {
        $driver = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
        $statements = $driver === 'sqlite' ? self::sqliteSchemaStatements() : self::mysqlSchemaStatements();

        foreach ($statements as $statement) {
            $pdo->exec($statement);
        }
    }

    private static function mysqlSchemaStatements(): array
    {
        return [
            "CREATE TABLE IF NOT EXISTS users (
                id INT PRIMARY KEY AUTO_INCREMENT,
                username VARCHAR(50) NOT NULL UNIQUE,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                api_key VARCHAR(64) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_users_api_key (api_key)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS files (
                id INT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NOT NULL,
                filename VARCHAR(255) NOT NULL,
                original_name VARCHAR(255),
                storage_path VARCHAR(500) NOT NULL,
                file_size BIGINT UNSIGNED NOT NULL,
                mime_type VARCHAR(100) NOT NULL,
                file_hash VARCHAR(64) NOT NULL,
                parent_folder_id INT NULL,
                is_deleted BOOLEAN DEFAULT FALSE,
                deleted_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_files_user_created (user_id, created_at),
                INDEX idx_files_deleted (is_deleted),
                INDEX idx_files_parent (parent_folder_id),
                CONSTRAINT fk_files_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                CONSTRAINT fk_files_parent FOREIGN KEY (parent_folder_id) REFERENCES files(id) ON DELETE SET NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS audit_log (
                id BIGINT PRIMARY KEY AUTO_INCREMENT,
                user_id INT NULL,
                action VARCHAR(50) NOT NULL,
                file_id INT NULL,
                ip_address VARCHAR(45),
                user_agent TEXT,
                details JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_audit_created_at (created_at),
                INDEX idx_audit_user_action (user_id, action),
                CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                CONSTRAINT fk_audit_file FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE SET NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        ];
    }

    private static function sqliteSchemaStatements(): array
    {
        return [
            "CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                api_key TEXT NOT NULL UNIQUE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS files (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                filename TEXT NOT NULL,
                original_name TEXT,
                storage_path TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                mime_type TEXT NOT NULL,
                file_hash TEXT NOT NULL,
                parent_folder_id INTEGER NULL,
                is_deleted INTEGER DEFAULT 0,
                deleted_at DATETIME NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (parent_folder_id) REFERENCES files(id) ON DELETE SET NULL
            )",
            "CREATE TABLE IF NOT EXISTS audit_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NULL,
                action TEXT NOT NULL,
                file_id INTEGER NULL,
                ip_address TEXT,
                user_agent TEXT,
                details TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE SET NULL
            )",
        ];
    }

    private static function seedAdminUser(PDO $pdo): void
    {
        $count = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        if ($count > 0) {
            return;
        }

        $username = Config::string('DEFAULT_ADMIN_USERNAME', 'admin');
        $email = Config::string('DEFAULT_ADMIN_EMAIL', 'admin@example.com');
        $password = Config::string('DEFAULT_ADMIN_PASSWORD', 'admin');
        $apiKey = bin2hex(random_bytes(32));
        $hash = password_hash($password, PASSWORD_BCRYPT);

        $stmt = $pdo->prepare('INSERT INTO users (username, email, password_hash, api_key) VALUES (:username, :email, :password_hash, :api_key)');
        $stmt->execute([
            ':username' => $username,
            ':email' => $email,
            ':password_hash' => $hash,
            ':api_key' => $apiKey,
        ]);
    }
}
