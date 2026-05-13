@echo off
echo ========================================
echo Jenky Frontend Startup
echo ========================================
echo.

cd frontend

echo Checking Node version...
node --version
echo.

echo Starting frontend dev server...
echo Frontend will be available at: http://localhost:3000
echo Press Ctrl+C to stop
echo.

npm run dev
