<?php
declare(strict_types=1);

namespace App;

final class Config
{
    private static bool $loaded = false;

    public static function load(string $rootPath): void
    {
        if (self::$loaded) {
            return;
        }

        if (class_exists(\Dotenv\Dotenv::class) && file_exists($rootPath . '/.env')) {
            \Dotenv\Dotenv::createMutable($rootPath)->safeLoad();
        }

        self::$loaded = true;
    }

    public static function string(string $key, string $default = ''): string
    {
        $value = $_ENV[$key] ?? getenv($key);
        return $value === false || $value === null || $value === '' ? $default : (string) $value;
    }

    public static function int(string $key, int $default): int
    {
        $value = self::string($key);
        return is_numeric($value) ? (int) $value : $default;
    }

    public static function csv(string $key, array $default = []): array
    {
        $value = self::string($key);
        if ($value === '') {
            return $default;
        }

        return array_values(array_filter(array_map('trim', explode(',', $value))));
    }
}
