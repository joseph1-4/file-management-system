<?php
// Generates random credentials and prints them as JSON
header('Content-Type: text/plain');
$data = [];
$data['db_pass'] = bin2hex(random_bytes(16));
$data['api_key'] = bin2hex(random_bytes(20));
$data['admin_pass'] = bin2hex(random_bytes(8));
$data['admin_hash'] = password_hash($data['admin_pass'], PASSWORD_BCRYPT);
echo json_encode($data, JSON_PRETTY_PRINT) . PHP_EOL;
