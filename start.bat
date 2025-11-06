@echo off
REM Image Captioning Application Startup Script for Windows

echo.
echo 🚀 Starting Image Captioning Application...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker and try again.
    pause
    exit /b 1
)

echo ✅ Docker is running
echo.

REM Build and start services
echo 🔨 Building and starting services...
docker-compose up --build

echo.
echo ✅ Application is running!
echo 🌐 Frontend: http://localhost:3000
echo 📡 API: http://localhost:8000
echo 📚 Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop all services

pause


