#!/usr/bin/env pwsh
# PowerShell script to run Flask with Python 3.10

$pythonExe = "c:\Users\hp\Documents\New folder\backend\venv310\Scripts\python.exe"
$backendDir = "c:\Users\hp\Documents\New folder\backend"

Write-Host "🐍 Using Python 3.10 from venv..." -ForegroundColor Cyan
& $pythonExe -c "import sys; print(f'Python {sys.version}')"

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
& $pythonExe -m pip install -r "$backendDir\requirements.txt" -q

Write-Host ""
Write-Host "🚀 Starting Flask API on http://localhost:5000" -ForegroundColor Green
Write-Host ""

cd $backendDir
& $pythonExe app.py
