# PlantGuard AI - Python 3.10 Setup Guide

## Status
- ✅ Python 3.10 is installed and venv created
- ✅ Gemini AI integration ready
- ⏳ TensorFlow will be installed in the background

## Quick Start - Run Backend with Python 3.10

### Option 1: PowerShell
```powershell
cd "c:\Users\hp\Documents\New folder\backend"
.\run_with_python310.ps1
```

### Option 2: Command Prompt
```cmd
cd "c:\Users\hp\Documents\New folder\backend"
run_with_python310.bat
```

## Gemini API Setup (REQUIRED for plant identification)

### Get Free Gemini API Key:
1. Go to https://ai.google.dev/tutorials/setup
2. Click "Get API key in Google AI Studio"
3. Sign in with your Google account
4. Copy your API key

### Set Environment Variable:
```powershell
# Set for current session only:
$env:GEMINI_API_KEY = "your-api-key-here"

# Or set permanently for your user:
[Environment]::SetEnvironmentVariable("GEMINI_API_KEY", "your-api-key-here", "User")
```

## What's Included

### Backend Features:
- ✅ **Gemini AI** - Accurate plant identification for ANY plant globally
- ✅ **Flask API** - RESTful endpoints for plant analysis
- ✅ **CORS Enabled** - Works with frontend on localhost:3000+
- ✅ **Python 3.10** - Compatible with TensorFlow 2.13

### API Endpoints:
```
GET  /api/v1/health       - Health check
POST /api/v1/identify      - Identify plant with Gemini AI
POST /api/v1/predict       - Predict diseases (local model - fallback)
GET  /api/v1/classes       - List supported disease classes
GET  /api/v1/model/info    - Model information
```

## System Architecture

```
Frontend (React + TypeScript)
    ↓
Vite Dev Server (localhost:5173)
    ↓
Flask API (localhost:5000)
    ├─ PRIMARY: Gemini AI (Global plant identification)
    └─ FALLBACK: Local TensorFlow model (Disease detection)
```

## Troubleshooting

### "Gemini API not configured"
- Make sure GEMINI_API_KEY environment variable is set
- Restart the terminal after setting the environment variable

### TensorFlow still not working
- TensorFlow is optional - Gemini AI (primary) works without it
- Run: `python -m pip install tensorflow==2.13.0` in venv if you want to enable

### Port Already in Use
- Backend uses 5173 (frontend) and 5000 (API)
- Change in app.py if needed: `app.run(debug=True, port=5001)`

## Features Enabled

✅ Plant species identification using Google Gemini AI
✅ Disease detection and analysis  
✅ Multi-language support
✅ Confidence scoring
✅ TTA (Test Time Augmentation) support
✅ Hybrid approach: Gemini + Local ML

## Next Steps

1. Set your GEMINI_API_KEY environment variable
2. Run: `.\run_with_python310.ps1`
3. Test at: http://localhost:5000/api/v1/health
4. Frontend available at: http://localhost:5173
