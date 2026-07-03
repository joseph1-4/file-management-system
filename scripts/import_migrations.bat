@echo off
setlocal
REM Import all SQL migration files into the XAMPP MySQL server using default XAMPP credentials.
set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
if not exist "%MYSQL%" (
  set "MYSQL=mysql"
)

set /p DB_NAME=Enter database name (will be created if missing): 
if "%DB_NAME%"=="" set "DB_NAME=file_management"

echo Importing migrations into database %DB_NAME%...
"%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS `%DB_NAME%` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
for %%f in ("%~dp0..\migrations\*.sql") do (
  echo Importing %%f
  "%MYSQL%" -u root "%DB_NAME%" < "%%~f"
)
echo Done.
pause
