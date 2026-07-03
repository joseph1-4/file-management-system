# File Management System

A local file-management application with a PHP JSON API, MySQL storage, and a React/Vite frontend.

## Stack

- Backend: PHP 8+, PDO, `vlucas/phpdotenv`
- Database: MySQL/MariaDB
- Frontend: React 18, Vite, Tailwind CSS, Axios
- Local server: XAMPP Apache/MySQL or PHP's built-in server for API development

## Project Structure

```text
apache/          Apache virtual host example
frontend/        React/Vite application
migrations/      Ordered MySQL schema migrations
public/          PHP web root and API router
scripts/         Setup, seed, and smoke-test utilities
src/             PHP application code
storage/uploads/ Uploaded files, ignored except .gitkeep
```

## Environment Setup

1. Install PHP dependencies:

   ```powershell
   composer install
   ```

2. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Update `.env` if your MySQL credentials or storage path differ.

4. Import database migrations:

   ```powershell
   scripts\import_migrations.bat
   ```

5. Create or refresh the admin user:

   ```powershell
   php scripts\seed_admin.php
   ```

   You can also pass credentials explicitly:

   ```powershell
   php scripts\seed_admin.php admin admin@example.com "change-this-password"
   ```

6. Verify the database connection:

   ```powershell
   composer db:test
   ```

## Running Locally

### Option A: XAMPP Apache

1. Start Apache and MySQL in XAMPP.
2. Add the virtual host from `apache/file-management.conf` to XAMPP's vhost config.
3. Add this hosts entry:

   ```text
   127.0.0.1 file-management.local
   ```

4. Restart Apache and open `http://file-management.local`.

### Option B: PHP API + Vite Frontend

Run the PHP API:

```powershell
php -S 127.0.0.1:8001 -t public
```

Run the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite proxy forwards `/login` and `/files` to `http://127.0.0.1:8001`.

## Useful Commands

```powershell
composer check
composer db:test
composer seed:admin
cd frontend; npm run build
```

## API Summary

- `POST /login` with JSON `{ "username": "...", "password": "..." }`
- `GET /files` with `X-API-Key`
- `POST /files` multipart upload field `file` with `X-API-Key`
- `GET /files/{id}` download with `X-API-Key`
- `DELETE /files/{id}` soft delete with `X-API-Key`

## Notes

- Uploaded files are stored outside git under `storage/uploads`.
- API keys are persistent and currently stored in the users table. This is fine for a local/internal prototype, but token rotation or sessions should be added before production use.
- Allowed MIME types and max upload size are controlled by `.env`.
