# Jenky - Quick Reference

Essential commands and workflows for daily use.

---

## 🚀 Starting the App

```bash
# Terminal 1: Backend
start-backend.bat

# Terminal 2: Frontend  
start-frontend.bat

# Open browser
http://localhost:3000
```

---

## 🔧 Common Commands

### Backend
```bash
# Start server
cd backend
uvicorn main:app --reload

# Check health
curl http://localhost:8000/health

# Check queue status
curl http://localhost:8000/queue/status

# List available models
curl http://localhost:8000/models/list

# Test single generation
curl -X POST http://localhost:8000/generate/single \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a cat", "steps": 20, "model": "sd15"}'
```

### Frontend
```bash
# Start dev server
cd frontend
npm run dev

# Build for production
npm run build

# Clear cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install
```

### GPU Monitoring
```bash
# Check GPU status
nvidia-smi

# Monitor in real-time
watch -n 1 nvidia-smi

# Check CUDA availability
python -c "import torch; print(torch.cuda.is_available())"
```

---

## 📝 Generation Workflow

1. **Select Model**
   - SD 1.5: Fast, 512x512, 4-6GB VRAM
   - SDXL: High quality, 1024x1024, 6-8GB VRAM
   - FLUX: State-of-art, 1024x1024, 10-12GB VRAM

2. **Enter Prompt**
   - Be descriptive: "a beautiful sunset over mountains, golden hour, cinematic"
   - Avoid: "make it good", "nice picture"

3. **Set Parameters**
   - Batch count: 1-20 images
   - Steps: 15-50 (20-25 recommended)
   - Dimensions: 512x512 or 1024x1024
   - Seed: -1 for random, or specific number for reproducibility

4. **Generate**
   - Click "Generate" button
   - Watch status: Lime → Lilac → Mint
   - Images appear in gallery as they complete

5. **Download**
   - Hover over image
   - Click "Download" button
   - Files saved as: `jenky_{seed}_{timestamp}.png`

---

## 🎨 Model Comparison

| Model | Size | Speed | Quality | VRAM | Best For |
|-------|------|-------|---------|------|----------|
| SD 1.5 | 512x512 | 3-5s | Good | 4-6GB | Quick iterations |
| SDXL | 1024x1024 | 8-12s | Excellent | 6-8GB | High quality |
| FLUX | 1024x1024 | 5-8s | State-of-art | 10-12GB | Best results |

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check Python version
python --version  # Need 3.10+

# Reinstall dependencies
pip install -r requirements.txt

# Check CUDA
nvidia-smi
```

### Frontend won't start
```bash
# Check Node version
node --version  # Need 18+

# Clear cache
rm -rf .next node_modules
npm install
```

### GPU Out of Memory
- Reduce image size (1024 → 512)
- Reduce steps (25 → 15)
- Use smaller model (FLUX → SDXL → SD15)
- Restart backend: `Ctrl+C` then restart

### WebSocket not connecting
- Check backend is running on port 8000
- Check browser console (F12) for errors
- Try different browser
- Restart both backend and frontend

### Images not displaying
- Check browser console for errors
- Check network tab for WebSocket messages
- Verify backend logs show "done" events
- Check `outputs/` folder has PNG files

---

## 📊 Performance Tips

### Optimize Generation Speed
- Use SD 1.5 for quick iterations
- Reduce steps to 15-20 for testing
- Use smaller dimensions (512x512)
- Close other GPU applications

### Optimize Quality
- Use FLUX for best results
- Increase steps to 30-50
- Use 1024x1024 dimensions
- Write detailed prompts

### Batch Processing
- Submit multiple batches (queue handles it)
- Use consistent settings for batch
- Monitor VRAM with `nvidia-smi`
- Queue processes sequentially (no parallel)

---

## 🔍 Monitoring

### Check Queue Status
```bash
curl http://localhost:8000/queue/status
```

Response:
```json
{
  "pending_jobs": 5,
  "active_jobs": 1,
  "total_jobs": 6
}
```

### Check GPU Usage
```bash
nvidia-smi --query-gpu=memory.used,memory.total --format=csv
```

### Check Outputs
```bash
ls -lh outputs/
# Should show PNG files + JSON metadata
```

---

## 📁 File Locations

```
Jenky/
├── backend/
│   ├── main.py              # API server
│   ├── core/                # Queue, WebSocket, schemas
│   ├── models/              # AI pipelines
│   └── utils/               # Storage, GPU monitoring
├── frontend/
│   ├── app/                 # Pages
│   ├── components/          # UI components
│   ├── lib/                 # API, WebSocket, types
│   └── public/fonts/        # Geist fonts (download manually)
├── outputs/                 # Generated images (auto-created)
├── models/                  # Model weights (auto-downloaded)
├── SETUP.md                 # Setup guide
├── CHECKLIST.md             # Pre-flight checklist
├── TESTING.md               # Testing guide
└── README.md                # Full documentation
```

---

## 🎯 Keyboard Shortcuts (Future)

Coming in Phase 6:
- `Ctrl+Enter` - Submit generation
- `Ctrl+K` - Focus prompt input
- `Esc` - Clear prompt
- `Ctrl+D` - Download all images

---

## 📚 Documentation

- **SETUP.md** - First-time setup
- **CHECKLIST.md** - Pre-flight verification
- **TESTING.md** - Comprehensive testing
- **DESIGN.md** - Design system
- **CLAUDE.md** - Development guidelines
- **AGENTS.md** - Workflow patterns
- **README.md** - Full documentation

---

## 🆘 Getting Help

1. Check browser console (F12) for errors
2. Check backend logs in terminal
3. Review TESTING.md for common issues
4. Check SETUP.md for configuration
5. Verify CHECKLIST.md items

---

**Quick Start:** `install.bat` → Download fonts → `start-backend.bat` + `start-frontend.bat` → http://localhost:3000
