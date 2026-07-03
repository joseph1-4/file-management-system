<?php
declare(strict_types=1);

namespace App\Models;

use PDO;

class File
{
    private PDO $pdo;
    private string $table = 'files';

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function create(string $filename, string $originalName, string $mimeType, int $size, int $userId, string $storagePath, string $fileHash, ?int $parentFolderId = null): int
    {
        $stmt = $this->pdo->prepare(
            "INSERT INTO {$this->table} (user_id, filename, original_name, storage_path, file_size, mime_type, file_hash, parent_folder_id) " .
            "VALUES (:user_id, :filename, :original_name, :storage_path, :file_size, :mime_type, :file_hash, :parent_folder_id)"
        );
        $stmt->execute([
            ':user_id' => $userId,
            ':filename' => $filename,
            ':original_name' => $originalName,
            ':storage_path' => $storagePath,
            ':file_size' => $size,
            ':mime_type' => $mimeType,
            ':file_hash' => $fileHash,
            ':parent_folder_id' => $parentFolderId,
        ]);
        return (int)$this->pdo->lastInsertId();
    }

    public function find(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM {$this->table} WHERE id = :id AND is_deleted = 0"
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function all(int $userId, int $limit = 100, int $offset = 0): array
    {
        $stmt = $this->pdo->prepare(
            "SELECT * FROM {$this->table} WHERE user_id = :user_id AND is_deleted = 0 ORDER BY created_at DESC LIMIT :limit OFFSET :offset"
        );
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
    public function count(int $userId): int
    {
        $stmt = $this->pdo->prepare("SELECT COUNT(*) FROM {$this->table} WHERE user_id = :user_id AND is_deleted = 0");
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->execute();
        return (int) $stmt->fetchColumn();
    }
    public function restore(int $id, int $userId): void
    {
        $stmt = $this->pdo->prepare("UPDATE {$this->table} SET is_deleted = FALSE WHERE id = :id AND user_id = :user_id");
        $stmt->execute([':id' => $id, ':user_id' => $userId]);
    }

    public function softDelete(int $id, int $userId): void
    {
        $stmt = $this->pdo->prepare(
            "UPDATE {$this->table} SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = :id AND user_id = :user_id"
        );
        $stmt->execute([':id' => $id, ':user_id' => $userId]);
    }

    public function delete(int $id): void
    {
        $stmt = $this->pdo->prepare("DELETE FROM {$this->table} WHERE id = :id");
        $stmt->execute([':id' => $id]);
    }
}
