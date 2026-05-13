# Jenky - Pre-Flight Checklist

Complete this checklist before running Jenky for the first time.

---

## ✅ Prerequisites

- [ ] Python 3.10+ installed (`python --version`)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] NVIDIA GPU with 4GB+ VRAM (check with `nvidia-smi`)
- [ ] CUDA 11.8+ installed (check with `nvidia-smi`)
- [ ] Git installed (for version control)

---

## ✅ Dependencies

### Backend
- [ ] Navigate to `backend/` folder
- [ ] Run `pip install -r requirements.txt`
- [ ] Verify no errors during installation
- [ ] Check PyTorch CUDA: `python -c "import torch; print(torch.cuda.is_available())"`
  - Should print `True` if GPU is available

### Frontend
- [ ] Navigate to `frontend/` folder
- [ ] Run `npm install`
- [ ] Verify no errors during installation
- [ ] Check `node_modules/` folder exists

---

## ✅ Fonts

- [ ] Visit https://vercel.com/font
- [ ] Download `GeistVF.woff2` (Geist Sans Variable)
- [ ] Download `GeistMonoVF.woff2` (Geist Mono Variable)
- [ ] Create folder `frontend/public/fonts/` if it doesn't exist
- [ ] Place both `.woff2` files in `frontend/public/fonts/`
- [ ] Verify file structure:
  ```
  frontend/public/fonts/
  ├── GeistVF.woff2
  └── GeistMonoVF.woff2
  ```

---

## ✅ Environment Files

### Backend
- [ ] Copy `backend/.env.example` to `backend/.env`
- [ ] Review settings (defaults should work)

### Frontend
- [ ] Copy `frontend/.env.local.example` to `frontend/.env.local`
- [ ] Verify API URLs:
  ```
  NEXT_PUBLIC_API_URL=http://localhost:8000
  NEXT_PUBLIC_WS_URL=ws://localhost:8000
  ```

---

## ✅ Folder Structure

- [ ] `backend/` folder exists with `main.py`
- [ ] `frontend/` folder exists with `package.json`
- [ ] `outputs/` folder will be created automatically
- [ ] `models/` folder will be created automatically (for model weights)

---

## ✅ First Run Test

### Backend
- [ ] Open Terminal 1
- [ ] Run `start-backend.bat` (or `cd backend && uvicorn main:app --reload`)
- [ ] Wait for "✓ Ready" message
- [ ] Verify server at http://localhost:8000/health
- [ ] Should return JSON with GPU info

### Frontend
- [ ] Open Terminal 2
- [ ] Run `start-frontend.bat` (or `cd frontend && npm run dev`)
- [ ] Wait for "ready started server" message
- [ ] Open browser at http://localhost:3000
- [ ] Verify page loads without errors
- [ ] Check browser console (F12) for errors

---

## ✅ Visual Verification

### Design System
- [ ] Fonts render correctly (Geist Sans for body, Geist Mono for code)
- [ ] Cards have shadow-as-border (no visible CSS borders)
- [ ] Status badges show pastel colors (lime, lilac, mint, pink)
- [ ] Typography has tight letter-spacing (especially headings)
- [ ] Colors match Vercel style (black #171717, white #ffffff)

### Layout
- [ ] Navigation bar at top (sticky)
- [ ] Hero section with title and description
- [ ] Generation form on left (2/3 width on desktop)
- [ ] Queue status on right (1/3 width on desktop, sticky)
- [ ] Result gallery below (responsive grid)
- [ ] Footer at bottom

### Responsive
- [ ] Desktop (1920x1080): 3-column gallery grid
- [ ] Tablet (768x1024): 2-column gallery grid
- [ ] Mobile (375x667): 1-column gallery grid

---

## ✅ First Generation Test

- [ ] Enter prompt: "a beautiful sunset over mountains"
- [ ] Select model: SD 1.5
- [ ] Set batch count: 3
- [ ] Set steps: 20
- [ ] Click "Generate" button
- [ ] Watch status badge change: Lime → Lilac → Mint
- [ ] Watch progress bar animate (0% → 33% → 66% → 100%)
- [ ] Images appear in gallery one by one
- [ ] All 3 images display correctly
- [ ] Each image shows prompt, seed, model
- [ ] Download button works on hover
- [ ] Check `outputs/` folder has 3 PNG files + 3 JSON files

---

## ✅ Backend Logs

During generation, backend should show:
```
📦 Batch created: abc123... (3 jobs)
✓ WebSocket connected: abc123...
⚙️  Processing job 1/3 (batch: abc123...)
✓ Job 1/3 completed (seed: 12345)
⚙️  Processing job 2/3 (batch: abc123...)
✓ Job 2/3 completed (seed: 67890)
⚙️  Processing job 3/3 (batch: abc123...)
✓ Job 3/3 completed (seed: 11111)
```

---

## ✅ GPU Monitoring

- [ ] Open Terminal 3
- [ ] Run `nvidia-smi` or `watch -n 1 nvidia-smi`
- [ ] During generation, VRAM usage should be:
  - SD 1.5: 4-6GB
  - SDXL: 6-8GB
  - FLUX: 10-12GB
- [ ] VRAM should stay stable (no memory leaks)
- [ ] After generation, VRAM should drop back to baseline

---

## ✅ Error Handling

- [ ] Test invalid prompt (empty string) → Should show validation error
- [ ] Test OOM (if GPU < 12GB, try FLUX at 1024x1024) → Should show error banner
- [ ] Restart backend mid-generation → Frontend should show reconnection attempts
- [ ] After backend restarts → Frontend should reconnect automatically

---

## 🎉 Success Criteria

All checkboxes above are checked, and:
- ✅ Backend starts without errors
- ✅ Frontend loads at http://localhost:3000
- ✅ Fonts render correctly (Geist Sans/Mono)
- ✅ Design matches DESIGN.md (shadow-as-border, pastel blocks)
- ✅ 3-image batch generates successfully
- ✅ Real-time progress updates work
- ✅ Images display in gallery
- ✅ VRAM stays stable
- ✅ No console errors

---

## 🚨 Troubleshooting

If any checks fail, see:
- [SETUP.md](SETUP.md) - Detailed setup instructions
- [TESTING.md](TESTING.md) - Comprehensive testing guide
- [README.md](README.md) - Full documentation

---

**Phase 5 Complete! Ready for Phase 6 (Polish) or production use.**
