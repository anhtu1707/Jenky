# Jenky

**Local AI Image Generation Platform**

A self-hosted AI generation platform that replaces ComfyUI/N8N with a clean, developer-focused interface. Built with FastAPI backend + Next.js frontend, supporting batch generation with real-time WebSocket progress tracking.

![Status](https://img.shields.io/badge/status-production%20ready-green)
![Phase](https://img.shields.io/badge/phase-6%20complete-green)

---

## Features

- 🎨 **Batch Generation** - 1 prompt → N images sequentially
- 🔄 **Real-time Progress** - WebSocket updates with pastel state indicators
- 🤖 **Multi-Model Support** - SD 1.5, SDXL, FLUX (configurable)
- 🎯 **Queue Management** - FIFO ordering, never deadlocks
- 💾 **Smart Storage** - Auto-save with metadata JSON
- 🎮 **GPU Optimized** - float16, attention slicing, xformers
- 🎨 **Beautiful UI** - Vercel+Figma design system
- ✅ **Input Validation** - Prevents bad requests
- 🚦 **Rate Limiting** - Max 3 concurrent batches per IP
- 📝 **Structured Logging** - Context-aware logs with emojis
- ⌨️ **Keyboard Shortcuts** - Ctrl+Enter to submit
- 📜 **Prompt History** - Last 10 prompts saved
- 📥 **Download All** - Batch download images
- 🖼️ **Lazy Loading** - Performance optimized gallery

---

## Tech Stack

**Backend:**
- FastAPI + Uvicorn
- PyTorch + Diffusers
- asyncio.Queue for job management
- WebSocket for real-time updates

**Frontend:**
- Next.js 14 with App Router
- TypeScript + Tailwind CSS
- Geist Sans/Mono fonts
- Real-time WebSocket client

**AI Models:**
- Stable Diffusion 1.5 (4-6GB VRAM)
- Stable Diffusion XL (8GB VRAM)
- FLUX.1-schnell (12GB+ VRAM)

---

## Quick Start

### Automated Setup (Windows)

```bash
# 1. Install dependencies
install.bat

# 2. Download Geist fonts (see SETUP.md)

# 3. Start backend (Terminal 1)
start-backend.bat

# 4. Start frontend (Terminal 2)
start-frontend.bat
```

### Manual Setup

See [SETUP.md](SETUP.md) for detailed step-by-step instructions.

**Prerequisites:**
- Python 3.10+
- Node.js 18+
- NVIDIA GPU with 4GB+ VRAM (or CPU for slow generation)
- CUDA 11.8+ (for GPU)
- Geist fonts (download from https://vercel.com/font)

---

## Project Structure

```
Jenky/
├── backend/              # FastAPI server
│   ├── main.py          # API endpoints
│   ├── core/            # Queue, WebSocket, schemas
│   ├── models/          # AI model pipelines
│   └── utils/           # Storage, GPU monitoring
├── frontend/            # Next.js app
│   ├── app/            # Pages and layouts
│   ├── components/     # UI components
│   └── lib/            # API client, WebSocket
├── outputs/            # Generated images (gitignored)
├── models/             # Model weights (gitignored)
├── CLAUDE.md           # Development guidelines
├── DESIGN.md           # Design system
└── AGENTS.md           # Workflow guidelines
```

---

## Development Status

### ✅ Phase 1: Backend Foundation (Complete)
- [x] FastAPI server with CORS
- [x] SD 1.5 pipeline with memory optimization
- [x] Single image generation endpoint
- [x] File storage with metadata
- [x] GPU monitoring utilities

### ✅ Phase 2: Queue System + WebSocket (Complete)
- [x] asyncio.Queue implementation
- [x] WebSocket endpoint
- [x] Batch generation endpoint
- [x] Real-time progress broadcasting

### ✅ Phase 3: Multi-Model Support (Complete)
- [x] SDXL pipeline
- [x] FLUX pipeline
- [x] Model switching logic

### ✅ Phase 4: Frontend Foundation (Complete)
- [x] Next.js setup with Tailwind
- [x] Design system implementation
- [x] UI components (form, gallery, status)
- [x] TypeScript interfaces
- [x] Responsive layout

### ✅ Phase 5: Integration (Complete)
- [x] WebSocket client with reconnection
- [x] API integration
- [x] State management
- [x] Real-time updates
- [x] Error handling
- [x] End-to-end flow

### ✅ Phase 6: Polish (Complete)
- [x] Input validation and rate limiting
- [x] Structured logging
- [x] Graceful shutdown
- [x] Keyboard shortcuts (Ctrl+Enter)
- [x] Prompt history (localStorage)
- [x] Download all + clear gallery
- [x] Lazy loading for images

---

## API Documentation

### Health Check
```bash
GET /health
```

Returns server status, GPU info, and available models.

### Generate Single Image
```bash
POST /generate/single
Content-Type: application/json

{
  "prompt": "a beautiful sunset over mountains",
  "negative_prompt": "blurry, low quality",
  "steps": 25,
  "width": 512,
  "height": 512,
  "seed": -1,
  "model": "sd15"
}
```

### List Models
```bash
GET /models/list
```

---

## Testing

```bash
# Health check
curl http://localhost:8000/health

# Generate test image
curl -X POST http://localhost:8000/generate/single \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a cat wearing sunglasses", "steps": 20, "model": "sd15"}'

# Check outputs
ls outputs/
```

---

## GPU Monitoring

```bash
# Monitor VRAM usage in real-time
watch -n 1 nvidia-smi

# Expected VRAM usage:
# - SD 1.5: 4-6GB
# - SDXL: 6-8GB
# - FLUX: 10-12GB
```

---

## Design System

Jenky uses a custom design system combining:
- **Vercel's monochrome precision** - Black (#171717) + White (#ffffff)
- **Figma's pastel blocks** - State indicators (lime, lilac, mint, pink)
- **Geist typography** - Aggressive negative tracking (-2.4px at 48px)
- **Shadow-as-border** - No CSS borders, only box-shadow

See [DESIGN.md](DESIGN.md) for full specification.

---

## Development Guidelines

- Follow [CLAUDE.md](CLAUDE.md) for coding patterns
- Follow [AGENTS.md](AGENTS.md) for workflow
- Use `npm run dev` for frontend (never `npm run build`)
- Use `uvicorn main:app --reload` for backend
- Monitor GPU with `nvidia-smi` during development
- Test each phase before moving to next

---

## Troubleshooting

### GPU Out of Memory
- Reduce image size (512x512 → 256x256)
- Reduce steps (25 → 15)
- Enable attention slicing (already enabled)
- Clear CUDA cache: `torch.cuda.empty_cache()`

### Backend won't start
- Check Python version: `python --version` (need 3.10+)
- Install dependencies: `pip install -r requirements.txt`
- Check CUDA: `nvidia-smi`

### Frontend won't start
- Check Node version: `node --version` (need 18+)
- Install dependencies: `npm install`
- Delete `.next` folder and restart

---

## Contributing

This is a personal project. See implementation plan at:
`C:\Users\Atussssssss\.claude\plans\cached-cuddling-raccoon.md`

---

## License

MIT

---

## Roadmap

- [x] Phase 1: Backend foundation
- [ ] Phase 2: Queue + WebSocket
- [ ] Phase 3: Multi-model support
- [ ] Phase 4: Frontend foundation
- [ ] Phase 5: Integration
- [ ] Phase 6: Polish + optimization
- [ ] Future: Video generation (AnimateDiff)
- [ ] Future: LoRA support
- [ ] Future: img2img pipeline

---

**Built with ❤️ using Claude Code**
