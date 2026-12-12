@echo off
setlocal
cd /d "%~dp0"
echo Starting Mastering DSA at http://127.0.0.1:8000/
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8000/
  py -m http.server 8000
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://127.0.0.1:8000/
  python -m http.server 8000
  goto :eof
)
echo Python 3 was not found. Please install Python 3 or use VS Code Live Server.
pause
