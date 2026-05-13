@echo off
echo ========================================
echo Jenky Backend Startup
echo ========================================
echo.

cd backend

echo Checking Python version...
python --version
echo.

echo Starting backend server...
echo Backend will be available at: http://localhost:8000
echo Press Ctrl+C to stop
echo.

uvicorn main:app --reload
