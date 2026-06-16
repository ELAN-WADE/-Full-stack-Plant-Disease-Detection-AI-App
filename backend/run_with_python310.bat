@echo off
REM Run Flask backend with Python 3.10
setlocal enabledelayedexpansion

echo Installing requirements with Python 3.10...
"c:\Users\hp\Documents\New folder\backend\venv310\Scripts\python.exe" -m pip install -r requirements.txt --quiet

echo.
echo Starting Flask API with Python 3.10...
"c:\Users\hp\Documents\New folder\backend\venv310\Scripts\python.exe" app.py

pause
