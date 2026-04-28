@echo off
echo Starting Market Indices App...

:: Start backend
set PYTHON=C:\Users\H_DASHTA\AppData\Local\Programs\Python\Python314\python.exe
start "Backend" cmd /k "cd /d %~dp0backend && %PYTHON% -m pip install -r requirements.txt -q && %PYTHON% -m uvicorn main:app --reload --port 8000"

:: Give backend a moment to start
timeout /t 3 /nobreak >nul

:: Start frontend
start "Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo.
pause
