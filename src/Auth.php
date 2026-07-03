<?php
declare(strict_types=1);

namespace App;

use PDO;

class Auth
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    private function getApiKey(): ?string
    {
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        foreach ($headers as $key => $value) {
            if (strtolower((string) $key) === 'x-api-key') {
                return trim((string) $value);
            }
        }

        $serverValue = $_SERVER['HTTP_X_API_KEY'] ?? null;
        return $serverValue ? trim((string) $serverValue) : null;
    }

    public function authenticate(): ?array
    {
        $apiKey = $this->getApiKey();
        if (!$apiKey) {
            return null;
        }

        $stmt = $this->pdo->prepare('SELECT * FROM users WHERE api_key = :api_key LIMIT 1');
        $stmt->execute([':api_key' => $apiKey]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        return $user ?: null;
    }
}
