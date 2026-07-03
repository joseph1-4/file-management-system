<?php
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

use App\Config;
use App\Database;
use App\Controllers\FileController;
use App\Controllers\AuthController;
use App\Http\Response;

Config::load(dirname(__DIR__));

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$pdo = Database::getConnection();
$storagePath = Config::string('STORAGE_PATH', dirname(__DIR__) . '/storage/uploads');

$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Auth routes (no API key required)
if ($method === 'POST' && $uri === '/login') {
    $authController = new AuthController($pdo);
    $authController->login();
} 
// File management routes (require API key)
elseif ($method === 'POST' && $uri === '/files') {
    $controller = new FileController($pdo, $storagePath);
    $controller->upload();
} elseif ($method === 'GET' && $uri === '/files') {
    $controller = new FileController($pdo, $storagePath);
    $controller->list();
} elseif ($method === 'GET' && preg_match('#^/files/(\d+)$#', $uri, $matches)) {
    $controller = new FileController($pdo, $storagePath);
    $controller->download((int)$matches[1]);
} elseif ($method === 'DELETE' && preg_match('#^/files/(\d+)$#', $uri, $matches)) {
    $controller = new FileController($pdo, $storagePath);
    $controller->delete((int)$matches[1]);
} else {
    Response::error('Not found', 404);
}
