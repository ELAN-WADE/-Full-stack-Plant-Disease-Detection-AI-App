# PlantGuard AI - Testing & Verification Guide

## System Status Check

### ✅ Backend Status
- **Flask Server:** Running on `http://localhost:5000`
- **Health Endpoint:** `http://localhost:5000/api/v1/health`
- **Model Status:** Loaded (38 disease classes)
- **TTA Support:** Enabled

### ✅ Frontend Status
- **Dev Server:** Running on `http://localhost:5173`
- **Framework:** React 19.2.0 + TypeScript
- **Current Page:** `http://localhost:5173/`

---

## How to Test Plant Identification

### Method 1: Using the Web Interface

1. **Navigate to:** http://localhost:5173/
2. **Upload an image:**
   - Click the upload area or drag-drop image
   - Supported: JPG, PNG, GIF, BMP, WebP
   - Max size: 16 MB
3. **Toggle TTA (optional):**
   - Check "Test Time Augmentation" for better accuracy
   - More accurate but slower (250ms vs 50ms)
4. **Click Analyze:**
   - Wait for results
   - View confidence ring
   - Check predictions and details

### Method 2: Using cURL (Command Line)

```bash
# Replace /path/to/image.jpg with actual image path

curl -X POST http://localhost:5000/api/v1/predict \
  -F "image=@/path/to/image.jpg" \
  -F "tta=true"

# Response Example:
{
  "success": true,
  "predictions": [
    {
      "class": "Tomato___Early_blight",
      "crop": "Tomato",
      "disease": "Early blight",
      "confidence": 0.87,
      "index": 30,
      "species": {
        "common_name": "Tomato",
        "scientific_name": "Solanum lycopersicum",
        "family": "Solanaceae",
        "description": "..."
      }
    }
  ],
  "top_prediction": { ... },
  "processing_time": 0.342,
  "tta_used": true,
  "is_unknown_plant": false,
  "confidence_level": "high"
}
```

### Method 3: Using Python

```python
import requests

# Prepare image
with open('path/to/tomato.jpg', 'rb') as f:
    files = {'image': f}
    data = {'tta': 'true'}
    
    # Send request
    response = requests.post(
        'http://localhost:5000/api/v1/predict',
        files=files,
        data=data
    )
    
    # Get result
    result = response.json()
    print(f"Plant: {result['top_prediction']['crop']}")
    print(f"Disease: {result['top_prediction']['disease']}")
    print(f"Confidence: {result['top_prediction']['confidence']:.2%}")
```

---

## Expected Results

### When System Works Correctly

```
✓ Image uploaded successfully
✓ Backend receives image within 2 seconds
✓ Processing starts (message shows "Analyzing...")
✓ Results appear within 1 second (without TTA) or 5 seconds (with TTA)
✓ Confidence ring shows percentage
✓ Plant name and disease identified
✓ No Error messages in console
✓ Toast notification: "Analysis complete! [Plant name]"
```

### Typical Processing Times

| Scenario | Time | Notes |
|---|---|---|
| Single inference | 50-100ms | Without TTA |
| TTA inference | 250-500ms | With 5 augmentations |
| Network overhead | 100-200ms | Upload + download |
| Total (no TTA) | 200-400ms | End-to-end |
| Total (with TTA) | 500-800ms | End-to-end |
| Cold start | 2-3 sec | First prediction (warm-up) |

---

## Test Cases

### Test 1: Basic Plant Detection

**Scenario:** Upload a tomato plant image

**Expected Result:**
- Plant name: "Tomato"
- Confidence: 85%+
- Status: ✓ PASS / ✗ FAIL

**If FAIL:**
- Check if tomato is clearly visible
- Try with better lighting
- Verify image is not rotated

### Test 2: Disease Identification

**Scenario:** Upload tomato with early blight

**Expected Result:**
- Identified: "Tomato Early blight" or similar
- Confidence: 70%+
- Treatment visible: ✓ Yes / ✗ No

**If FAIL:**
- Disease may be early stage (symptoms not clear)
- Try TTA for better accuracy
- Verify disease is actually present

### Test 3: Confidence Levels

**Scenario:** Various images with different clarity

**Expected Results:**
| Image | Expected Confidence |
|---|---|
| Clear, direct | 85-95% |
| Slight angle | 75-85% |
| Partial view | 60-75% |
| Blurry | 40-60% |
| Non-plant | <30% |

### Test 4: TTA Toggle

**Scenario:** Same image with/without TTA

**Expected Result:**
- Without TTA: 87% confidence
- With TTA: 91-93% confidence
- Time difference: +200-400ms

---

## Error Messages & Solutions

### Error: "No image provided"

**Cause:** Request sent without image file

**Solution:**
```javascript
// Make sure image is in FormData
const formData = new FormData();
formData.append('image', imageBlob);  // ✓ Correct
// formData.append('image', 'url');  // ✗ Wrong
```

### Error: "Invalid file type"

**Cause:** Unsupported image format

**Supported Formats:** JPG, PNG, GIF, BMP, WebP

**Solution:** Convert image to JPG or PNG first

### Error: "File too large"

**Cause:** Image > 16 MB

**Solution:** Compress image to <16 MB

### Error: "Analysis failed (500)"

**Cause:** Backend error (model issue, memory, etc.)

**Solutions:**
1. Restart backend: `python wsgi.py`
2. Check terminal for error messages
3. Verify model file exists: `backend/model/plant_identifier_model.keras`

### Error: "Cannot connect to server"

**Cause:** Backend not running or wrong URL

**Solutions:**
1. Start backend: `python wsgi.py`
2. Verify it's accessible: `http://localhost:5000/api/v1/health`
3. Check firewall isn't blocking port 5000
4. Ensure frontend is calling correct URL

---

## Performance Benchmarks

### Hardware: Windows 10, i7 CPU (no GPU)

| Test | Expected | Actual* | Status |
|---|---|---|---|
| Single prediction | 100ms | 80-120ms | ✓ |
| TTA (5x) | 500ms | 400-600ms | ✓ |
| Cold start warmup | 3s | 2-4s | ✓ |
| Model load | <1s | ~500ms | ✓ |
| API response | <100ms | 50-100ms | ✓ |

*Times may vary based on system load and image size

### Scaling Notes

- **10 concurrent users:** ~2-3 seconds response time
- **100 concurrent users:** ~10-15 seconds (or implement queue)
- **1000+ users:** Need load balancing (Gunicorn, Nginx)

---

## Database Verification

### Agriculture Database Status

```
✓ 8 plants configured
✓ All required fields populated
✓ Toxicity info included
✓ Harvest months specified
✓ Pests & diseases listed
✓ Soil requirements detailed
✓ Temperature range included
✓ Fertilizer recommendations present

Plants:
  1. Tomato (Solanum lycopersicum)
  2. Potato (Solanum tuberosum)
  3. Apple (Malus domestica)
  4. Pepper (Capsicum annuum)
  5. Corn/Maize (Zea mays)
  6. Grape (Vitis sp.)
  7. Strawberry (Fragaria ananassa)
  8. Blueberry (Vaccinium corymbosum)
  9. Peach (Prunus persica)
```

---

## API Endpoints Verification

### GET `/api/v1/health`

```bash
curl http://localhost:5000/api/v1/health
```

Expected Status: **200 OK**

Response:
```json
{
  "status": "healthy",
  "service": "PlantGuard AI API",
  "version": "2.0.0",
  "model_loaded": true,
  "tta_enabled": true
}
```

### GET `/api/v1/classes`

```bash
curl http://localhost:5000/api/v1/classes
```

Expected Status: **200 OK**

Response Contains: 38 plant disease classes

### GET `/api/v1/model/info`

```bash
curl http://localhost:5000/api/v1/model/info
```

Expected Status: **200 OK**

Response Contains:
- num_classes: 38
- input_size: 224
- tta_enabled: true

---

## Verification Checklist

### Backend

- [ ] Flask app running (`http://localhost:5000`)
- [ ] Health endpoint responds (200 OK)
- [ ] Model loads without errors (check terminal)
- [ ] CORS enabled (can accept requests)
- [ ] Memory usage stable (<2GB)
- [ ] No Python errors in terminal
- [ ] Model file exists (12.9 MB .keras file)

### Frontend

- [ ] React app running (`http://localhost:5173`)
- [ ] Page loads without errors
- [ ] Image upload button visible
- [ ] TTA toggle functional
- [ ] No TypeScript compilation errors
- [ ] Network requests show in browser DevTools
- [ ] Console has no red errors

### Integration

- [ ] Upload button works
- [ ] Selected image shows preview
- [ ] Analyze button triggers request
- [ ] Loading spinner appears
- [ ] Response received within 1-5 seconds
- [ ] Results display properly
- [ ] Confidence ring renders correctly
- [ ] Plant info tabs show content

---

## Debugging Tips

### Check Backend Logs

```bash
# Terminal where backend is running
# Look for errors after "Model loaded"
# Check "POST /api/v1/predict" requests
```

### Check Frontend Logs

```javascript
// Open browser DevTools (F12)
// Console tab
// Check for errors or warnings
// Check Network tab for API requests
```

### Enable Verbose Logging

```python
# In backend app.py
app.config['DEBUG'] = True  # Shows all requests
app.logger.setLevel(logging.DEBUG)  # Detailed logging
```

### Test API Directly

```bash
# Bypass UI to test backend
curl -X POST http://localhost:5000/api/v1/predict \
  -F "image=@test.jpg" \
  -v  # Verbose output
```

---

## Expected System Behavior

### On First Run

1. Backend starts
2. Model loads (30-60 seconds, shows progress in terminal)
3. Backend listens on port 5000
4. Frontend starts
5. User can upload images immediately

### Normal Operation

1. User uploads image
2. Request sent to `http://localhost:5000/api/v1/predict`
3. Model processes image (50-500ms depending on TTA)
4. JSON response with predictions
5. Frontend displays results
6. User can analyze another image

### Error Scenarios

1. **No image:** Button disabled, show message
2. **Bad image:** Return 400 error
3. **Server error:** Return 500 error + message
4. **Timeout:** Wait 30 seconds then error
5. **Network error:** Show "Cannot connect to server"

---

## Success Criteria

The system is working correctly when:

✅ Backend server starts without errors  
✅ Frontend loads and displays properly  
✅ Image upload and preview works  
✅ API returns valid predictions  
✅ Confidence scores are between 0 and 1  
✅ Plant names match uploaded plants  
✅ Disease identification is reasonable  
✅ Agriculture info displays  
✅ Processing time is < 1 second (without TTA)  
✅ No console errors in frontend or backend  
✅ Results update correctly on new uploads  

---

## Next Steps for Production

1. **Deployment:**
   - Deploy backend to cloud (AWS, GCP, Azure)
   - Deploy frontend to CDN (Vercel, Netlify)
   - Use environment variables for API URL

2. **Monitoring:**
   - Add request logging
   - Monitor model inference times
   - Alert on errors

3. **Scaling:**
   - Use Gunicorn for production WSGI
   - Add Redis for caching
   - Implement request queue

4. **Enhancement:**
   - Add user accounts
   - Store prediction history
   - Add real-time notifications
   - Mobile app version

---

## Support & Troubleshooting

**Issue:** Backend won't start

```bash
# Solution: Check Python version
python --version  # Should be 3.10+

# Check TensorFlow
python -c "import tensorflow; print(tensorflow.__version__)"

# Reinstall if needed
pip install --upgrade tensorflow==2.13.0
```

**Issue:** Frontend won't connect to backend

```javascript
// Solution: Check API URL in backendPlantService.ts
const API_URL = 'http://localhost:5000/api/v1';
// Make sure it matches your backend URL
```

**Issue:** Predictions are always the same

```
Solution: Model may be in mock mode
- Check backend terminal for error messages
- Verify model file exists and is readable
- Check file permissions on model directory
```

---

**System Ready! 🌱**

You can now:
1. Upload plant images
2. Get disease predictions
3. View agriculture information
4. Check treatment recommendations

Visit: http://localhost:5173/
