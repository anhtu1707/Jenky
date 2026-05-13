@echo off
echo ========================================
echo Jenky Backend Startup
echo ========================================
echo.

cd backend

echo Checking Python version...
py --version || python --version
echo.

echo Starting backend server...
echo Backend will be available at: http://localhost:8000
echo Press Ctrl+C to stop
echo.

py -m uvicorn main:app --reload || python -m uvicorn main:app --reload
