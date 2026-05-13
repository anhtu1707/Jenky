@echo off
echo ========================================
echo Jenky - Installation Script
echo ========================================
echo.

echo [1/4] Checking prerequisites...
echo.

echo Checking Python version...
py --version || python --version || python3 --version || (
    echo ERROR: Python not found. Please install Python 3.10+
    pause
    exit /b 1
)
echo.

echo Checking Node version...
node --version || (
    echo ERROR: Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)
echo.

echo [2/4] Installing backend dependencies...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..
echo Backend dependencies installed successfully!
echo.

echo [3/4] Installing frontend dependencies...
cd frontend
npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..
echo Frontend dependencies installed successfully!
echo.

echo [4/4] Creating environment files...
if not exist backend\.env (
    copy backend\.env.example backend\.env
    echo Created backend/.env
)
if not exist frontend\.env.local (
    copy frontend\.env.local.example frontend\.env.local
    echo Created frontend/.env.local
)
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo IMPORTANT: Download Geist fonts before running:
echo 1. Visit https://vercel.com/font
echo 2. Download GeistVF.woff2 and GeistMonoVF.woff2
echo 3. Place them in frontend/public/fonts/
echo.
echo To start the app:
echo   Backend:  start-backend.bat
echo   Frontend: start-frontend.bat
echo.
echo See SETUP.md for detailed instructions.
echo.
pause
