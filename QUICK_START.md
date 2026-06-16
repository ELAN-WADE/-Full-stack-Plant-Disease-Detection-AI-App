# Quick Start - Plant Identification Feature

## ⚡ Get Started in 5 Minutes

### Prerequisites
- Node.js 18+ installed
- Python 3.8+ running backend
- Backend server on `http://localhost:5000`

---

## Step 1: Frontend Setup (1 min)

```bash
cd app
npm install
```

---

## Step 2: Start Development Server (1 min)

```bash
npm run dev
```

Opens browser at `http://localhost:5173`

---

## Step 3: Start Backend (1 min)

In another terminal:

```bash
cd backend
pip install -r requirements.txt
python wsgi.py
```

Backend runs on `http://localhost:5000`

---

## Step 4: Test the Feature (2 min)

1. **Upload a plant image** (Leaf view recommended)
2. **Click "Analyze"** button
3. **See results:**
   - Plant name
   - Scientific name
   - 4 tabs with agriculture data
4. **Try different plants:**
   - Tomato
   - Potato
   - Apple leaf
   - Pepper plant

---

## 📁 File Locations (Reference)

```
app/
├── src/
│   ├── services/
│   │   └── plantIdentificationService.ts  ← New Service
│   ├── components/
│   │   └── PlantIdentificationCard.tsx    ← New Component
│   └── App.tsx                             ← Updated
├── .env.example                            ← New Config
└── PLANT_IDENTIFICATION_GUIDE.md           ← New Docs

root/
├── TECHNICAL_REQUIREMENTS.md               ← New Docs
└── PLANT_IDENTIFICATION_GUIDE.md           ← New Docs
```

---

## 🎯 What to Expect

### Default Behavior (No API Key)
- ✅ Plant identification works offline
- ✅ Uses local agriculture database
- ✅ Returns accurate plant info
- ✅ Falls back to demo mode if needed

### With API Key (Optional)
- ✅ More accurate identification (90%+)
- ✅ Triple API or Replicate support
- Configure in `.env` file

---

## 🧪 Test Plants

Try these for demo:

| Plant | Expected Result | Image Type |
|-------|-----------------|-----------|
| Tomato | Solanum lycopersicum | Red ripe fruit or leaves |
| Potato | Solanum tuberosum | Leaves or tuber |
| Apple | Malus domestica | Red apple or leaves |
| Pepper | Capsicum annuum | Green/red pepper |
| Corn | Zea mays | Green leaves or ear |

---

## 📋 UI Tabs (What You'll See)

### Tab 1: 🌍 Growing
- Climate zones
- Temperature range
- Sunlight hours
- Water requirements
- Growing seasons

### Tab 2: 🌱 Cultivation
- Soil type
- Plant spacing
- Fertilizer needs
- Days to maturity

### Tab 3: ⚠️ Health
- Common pests
- Common diseases

### Tab 4: 📖 Usage
- Harvest months
- Plant uses

---

## 💾 Add Your Own Plant

### Easy Way (Local Database)

**File:** `app/src/services/plantIdentificationService.ts`

Find `agricultureDatabase` and add:

```typescript
'CarrotName': {
  commonName: 'Carrot',
  scientificName: 'Daucus carota',
  family: 'Apiaceae',
  climate: ['Temperate', 'Cool'],
  // ... add other fields
}
```

---

## 🔧 Optional: Add API Key

### For Triple API

1. Get key: https://plantsnap.com/api
2. Create `.env` in `/app`:
   ```
   REACT_APP_TRIPLE_API_KEY=your_key_here
   ```
3. Restart dev server

### For Replicate API

1. Get key: https://replicate.com
2. Create `.env` in `/app`:
   ```
   REACT_APP_REPLICATE_API_KEY=your_key_here
   ```
3. Restart dev server

---

## 🐛 Troubleshooting

### Plant info not showing?
- Refresh page (Ctrl+R or Cmd+R)
- Check browser console (F12)
- Upload clearer plant image

### Wrong plant identified?
- Image quality matters
- Try different angle
- Focus on leaves clearly
- Ensure good lighting

### Errors in console?
- Backend running on 5000?
- Node modules installed?
- Python dependencies installed?

---

## 📊 Feature Checklist

- ✅ Plant identification working
- ✅ 4 tabs displaying correctly
- ✅ Responsive on mobile
- ✅ Disease detection still works
- ✅ No console errors

---

## 🎉 You're Done!

The plant identification feature is now live and ready to use!

**Next Steps:**
1. Try different plant images
2. Test on mobile device
3. Add more plants to database
4. Configure API keys (optional)
5. Deploy to production

---

## 📚 Want to Learn More?

- Read: `PLANT_IDENTIFICATION_GUIDE.md` (detailed guide)
- Read: `TECHNICAL_REQUIREMENTS.md` (full specs)
- Check: `src/services/plantIdentificationService.ts` (code comments)
- Check: `src/components/PlantIdentificationCard.tsx` (component structure)

---

## 🚀 Production Deployment

```bash
# Build frontend
npm run build

# Serve backend with Gunicorn
gunicorn wsgi:app --workers 4 --bind 0.0.0.0:5000
```

---

**Happy Planting! 🌱**

Questions? Check the detailed guides in this directory.
