<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Http\Response;
use PDO;

class AuthController
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function login(): void
    {
        $input = json_decode(file_get_contents('php://input'), true);

        if (!is_array($input) || !isset($input['username'], $input['password'])) {
            Response::error('Missing username or password', 400);
            return;
        }

        $username = trim((string) $input['username']);
        $password = trim((string) $input['password']);

        if ($username === '' || $password === '') {
            Response::error('Username and password are required', 400);
            return;
        }

        $stmt = $this->db->prepare('SELECT id, username, password_hash, api_key FROM users WHERE username = :username LIMIT 1');
        $stmt->execute([':username' => $username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user['password_hash'])) {
            Response::error('Invalid username or password', 401);
            return;
        }

        Response::json([
            'id' => (int) $user['id'],
            'username' => $user['username'],
            'api_key' => $user['api_key'],
            'message' => 'Login successful',
        ]);
    }
}
