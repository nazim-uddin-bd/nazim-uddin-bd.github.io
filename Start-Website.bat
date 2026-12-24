@echo off
cd /d "%~dp0"
curl -s -o nul -m 3 http://localhost:5190/
if not errorlevel 1 (
  start "" http://localhost:5190
  exit /b
)
git remote get-url origin >nul 2>nul
if not errorlevel 1 (
  echo Getting your latest changes from the admin panel...
  git pull --ff-only
)
if not exist node_modules call npm install
echo Your website is starting. Keep this window open while you look at it.
echo To stop the website, close this window.
call npm run dev -- --open
pause
