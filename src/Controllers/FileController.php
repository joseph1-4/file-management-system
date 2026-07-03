<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Auth;
use App\Config;
use App\Http\Response;
use App\Models\File;
use PDO;

class FileController
{
    private PDO $db;
    private string $storagePath;
    private Auth $auth;
    private ?int $currentUserId = null;
    private int $maxFileSize;
    private array $allowedMimes;

    public function __construct(PDO $db, string $storagePath)
    {
        $this->db = $db;
        $this->storagePath = rtrim($storagePath, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        $this->auth = new Auth($db);
        $this->maxFileSize = Config::int('MAX_FILE_SIZE', 10 * 1024 * 1024);
        $this->allowedMimes = Config::csv('ALLOWED_MIME', ['image/*', 'application/pdf', 'text/plain']);
    }

    private function authenticate(): bool
    {
        $user = $this->auth->authenticate();
        if (!$user) {
            Response::error('Invalid API key', 401);
            return false;
        }

        $this->currentUserId = (int) $user['id'];
        return true;
    }

    private function isMimeAllowed(string $mime): bool
    {
        foreach ($this->allowedMimes as $pattern) {
            $regex = '#^' . str_replace('\*', '.*', preg_quote($pattern, '#')) . '$#i';
            if (preg_match($regex, $mime)) {
                return true;
            }
        }

        return false;
    }

    private function ensureStoragePath(): bool
    {
        if (!is_dir($this->storagePath) && !mkdir($this->storagePath, 0755, true)) {
            return false;
        }

        return is_writable($this->storagePath);
    }

    private function cleanDownloadName(string $name): string
    {
        $name = trim(str_replace(["\r", "\n", '"', '\\'], '', $name));
        return $name !== '' ? $name : 'download';
    }

    private function logAudit(string $action, ?int $fileId = null, array $details = []): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO audit_log (user_id, action, file_id, ip_address, user_agent, details)
             VALUES (:user_id, :action, :file_id, :ip_address, :user_agent, :details)'
        );
        $stmt->execute([
            ':user_id' => $this->currentUserId,
            ':action' => $action,
            ':file_id' => $fileId,
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
            ':details' => json_encode($details, JSON_UNESCAPED_SLASHES),
        ]);
    }

    public function upload(): void
    {
        if (!$this->authenticate()) {
            return;
        }

        if (!$this->ensureStoragePath()) {
            Response::error('Upload storage is not writable', 500);
            return;
        }

        if (!isset($_FILES['file'])) {
            Response::error('No file provided', 400);
            return;
        }

        $uploaded = $_FILES['file'];
        if ($uploaded['error'] !== UPLOAD_ERR_OK) {
            Response::error('Upload error', 400);
            return;
        }

        if ($uploaded['size'] > $this->maxFileSize) {
            Response::error('File exceeds maximum allowed size', 413);
            return;
        }

        $mime = mime_content_type($uploaded['tmp_name']) ?: 'application/octet-stream';
        if (!$this->isMimeAllowed($mime)) {
            Response::error('MIME type not allowed', 415);
            return;
        }

        $originalName = basename((string) $uploaded['name']);
        $fileHash = hash_file('sha256', $uploaded['tmp_name']);
        $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
        $ext = preg_match('/^[a-z0-9]{1,12}$/', $ext) ? $ext : '';
        $filename = bin2hex(random_bytes(16)) . ($ext ? '.' . $ext : '');
        $dest = $this->storagePath . $filename;

        if (!move_uploaded_file($uploaded['tmp_name'], $dest)) {
            Response::error('Failed to move uploaded file', 500);
            return;
        }

        $fileModel = new File($this->db);
        $fileId = $fileModel->create(
            $filename,
            $originalName,
            $mime,
            (int) $uploaded['size'],
            (int) $this->currentUserId,
            $this->storagePath,
            $fileHash
        );

        $this->logAudit('upload', $fileId, ['filename' => $filename, 'original_name' => $originalName]);
        Response::json(['id' => $fileId, 'message' => 'File uploaded'], 201);
    }

    public function list(): void
    {
        if (!$this->authenticate()) {
            return;
        }

        $limit = min(max((int) ($_GET['limit'] ?? 100), 1), 100);
        $offset = max((int) ($_GET['offset'] ?? 0), 0);
        $fileModel = new File($this->db);

        Response::json([
            'items' => $fileModel->all((int) $this->currentUserId, $limit, $offset),
            'total' => $fileModel->count((int) $this->currentUserId),
            'limit' => $limit,
            'offset' => $offset,
        ]);
    }

    public function download(int $id): void
    {
        if (!$this->authenticate()) {
            return;
        }

        $fileModel = new File($this->db);
        $record = $fileModel->find($id);
        if (!$record || (int) $record['user_id'] !== $this->currentUserId) {
            Response::error('File not found', 404);
            return;
        }

        $path = $this->storagePath . $record['filename'];
        if (!is_file($path)) {
            Response::error('File no longer exists on disk', 410);
            return;
        }

        $this->logAudit('download', $id);
        header('Content-Type: ' . $record['mime_type']);
        header('Content-Disposition: attachment; filename="' . $this->cleanDownloadName(basename((string) $record['original_name'])) . '"');
        header('Content-Length: ' . filesize($path));
        readfile($path);
    }

    public function delete(int $id): void
    {
        if (!$this->authenticate()) {
            return;
        }

        $fileModel = new File($this->db);
        $record = $fileModel->find($id);
        if (!$record || (int) $record['user_id'] !== $this->currentUserId) {
            Response::error('File not found', 404);
            return;
        }

        $fileModel->softDelete($id, (int) $this->currentUserId);
        $this->logAudit('delete', $id);
        Response::json(['message' => 'File soft-deleted']);
    }
}
