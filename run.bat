@echo off
REM Assembli - run from Windows cmd: just type  run.bat  (first run also installs + seeds)
REM No parenthesised IF blocks in this file on purpose: folder names with ( ) in
REM them (like "assembli-fullstack-with-photos (1)") break those blocks in cmd.
title Assembli
cd /d "%~dp0"

where node >nul 2>&1
if not errorlevel 1 goto :nodeok
echo [ERROR] Node.js is not installed or not in PATH.
echo Install Node.js 18 or newer from https://nodejs.org/ , restart cmd, then run run.bat again.
pause
exit /b 1
:nodeok
for /f "tokens=*" %%v in ('node -v') do echo Node %%v

if exist .env goto :envok
echo Creating .env from .env.example ...
copy .env.example .env >nul
:envok

if exist node_modules goto :depok
echo Installing dependencies (first run, may take a minute) ...
call npm install
if errorlevel 1 goto :installfail
:depok

if exist .seeded goto :seedok
echo Seeding the catalog (events, services, 72 providers, reviews) ...
call npm run seed
if errorlevel 1 goto :seedfail
echo seeded > .seeded
:seedok

REM If port 3000 is already taken by an older server still running,
REM use 3001 instead so run.bat does not crash with EADDRINUSE.
netstat -ano | findstr /C:":3000" | findstr /C:"LISTENING" >nul
if errorlevel 1 goto :portok
echo.
echo [INFO] Port 3000 is busy - an older server is still running.
echo [INFO] Starting Assembli on port 3001 instead - open http://localhost:3001
echo [INFO] To free port 3000 later, close the older cmd window running the server.
echo Press Ctrl+C to stop this server.
echo.
set PORT=3001
goto :startserver
:portok
echo.
echo Assembli is starting - open http://localhost:3000 in your browser
echo Press Ctrl+C to stop the server.
echo.
:startserver
call npm start
pause
exit /b 0

:installfail
echo.
echo [ERROR] npm install failed. Check your internet connection and try again.
pause
exit /b 1

:seedfail
echo.
echo [ERROR] Seed failed - MongoDB is probably not running.
echo Start MongoDB first, then run run.bat again:
echo   - Local MongoDB: install MongoDB Community Server, it runs as a Windows service,
echo     or in an admin cmd run:  net start MongoDB
echo   - Or use MongoDB Atlas (free): put your connection string in .env as MONGODB_URI
echo     and delete the .seeded file if it was created, then run run.bat again.
pause
exit /b 1
