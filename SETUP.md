# Jenky - Setup Guide

Quick setup guide to get Jenky running for the first time.

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- NVIDIA GPU with 4GB+ VRAM (or CPU for slow generation)
- CUDA 11.8+ (for GPU)

---

## Step 1: Download Geist Fonts

Download the following fonts and place them in `frontend/public/fonts/`:

1. **Geist Sans Variable**: [GeistVF.woff2](https://vercel.com/font)
2. **Geist Mono Variable**: [GeistMonoVF.woff2](https://vercel.com/font)

Visit https://vercel.com/font to download both fonts.

**Expected structure:**
```
frontend/
└── public/
    └── fonts/
        ├── GeistVF.woff2
        └── GeistMonoVF.woff2
```

---

## Step 2: Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create environment file (optional)
cp .env.example .env

# Start backend server
uvicorn main:app --reload
```

**Expected output:**
```
🚀 Jenky Backend Starting...
📁 Outputs directory: ../outputs
🎮 GPU: NVIDIA GeForce RTX 3080
🔧 CUDA: 11.8
🤖 Available models: sd15, sdxl, flux
🔄 Queue worker started, waiting for jobs...
✓ Ready
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Verify backend:**
```bash
curl http://localhost:8000/health
```

---

## Step 3: Frontend Setup

```bash
cd frontend

# Install Node dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Start dev server
npm run dev
```

**Expected output:**
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
- event compiled client and server successfully
```

**Open browser:** http://localhost:3000

---

## Step 4: First Generation Test

1. Open http://localhost:3000
2. Enter prompt: "a beautiful sunset over mountains"
3. Select model: SD 1.5
4. Set batch count: 3
5. Click "Generate"
6. Watch real-time progress (lime → lilac → mint)
7. Images appear in gallery as they complete

---

## Troubleshooting

### Backend won't start
```bash
# Check Python version
python --version  # Need 3.10+

# Check CUDA
nvidia-smi

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Frontend won't start
```bash
# Check Node version
node --version  # Need 18+

# Clear cache and reinstall
rm -rf .next node_modules
npm install
```

### Fonts not loading
- Verify `GeistVF.woff2` and `GeistMonoVF.woff2` are in `frontend/public/fonts/`
- Check browser console for 404 errors
- Clear browser cache

### GPU Out of Memory
- Reduce image size (1024 → 512)
- Reduce steps (25 → 15)
- Use smaller model (FLUX → SDXL → SD15)
- Restart backend to clear CUDA cache

---

## Next Steps

After successful setup:
1. Follow [TESTING.md](TESTING.md) for comprehensive testing
2. Read [README.md](README.md) for full documentation
3. Check [DESIGN.md](DESIGN.md) for design system details

---

**Ready to generate! 🎨**
