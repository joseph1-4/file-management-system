-- Optional production-style database user.
-- Replace CHANGE_ME_STRONG_PASSWORD before running.
CREATE USER IF NOT EXISTS 'file_app'@'localhost' IDENTIFIED BY 'CHANGE_ME_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON file_management.* TO 'file_app'@'localhost';
FLUSH PRIVILEGES;
