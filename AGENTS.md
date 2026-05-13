# AGENTS Guidelines for Jenky

This repository contains a local AI generation platform with FastAPI backend and Next.js frontend. When working on the project interactively with an agent (e.g., Claude Code, Cursor, Copilot CLI), please follow the guidelines below to ensure smooth development workflow, especially Hot Module Replacement (HMR) and GPU memory management.

## 1. Development Server Management

### Frontend (Next.js)
* **Always use `npm run dev` (or `pnpm dev`, `yarn dev`)** while iterating on the frontend. This starts Next.js in development mode with hot-reload enabled.
* **Do _not_ run `npm run build` inside the agent session.** Running the production build command switches the `.next` folder to production assets which disables hot reload and can leave the development server in an inconsistent state.
* If a production build is required, do it outside of the interactive agent workflow.

### Backend (FastAPI)
* **Always use `uvicorn main:app --reload`** for backend development. The `--reload` flag enables auto-restart on code changes.
* **Do _not_ use `uvicorn main:app` without `--reload`** during development — you'll need to manually restart after every change.
* Backend runs on `http://localhost:8000` by default.
* API docs available at `http://localhost:8000/docs` (Swagger UI).

### Running Both Simultaneously
```bash
# Terminal 1 (Backend)
cd backend
uvicorn main:app --reload

# Terminal 2 (Frontend)
cd frontend
npm run dev
```

## 2. GPU Memory Management

**CRITICAL:** Jenky runs AI models on GPU. Improper memory management will cause OOM (Out Of Memory) crashes.

### Before Starting Development
```bash
# Check GPU status
nvidia-smi

# Should show available VRAM (8GB+ recommended for SD 1.5, 12GB+ for FLUX)
```

### During Development
* **Always use `torch.float16`** for model loading — never `float32` unless explicitly needed.
* **Enable memory optimizations:**
  ```python
  pipe.enable_attention_slicing()
  pipe.enable_xformers_memory_efficient_attention()  # if xformers installed
  ```
* **Clear CUDA cache when switching models:**
  ```python
  import torch
  torch.cuda.empty_cache()
  ```
* **Monitor VRAM during generation:**
  ```bash
  watch -n 1 nvidia-smi  # Updates every second
  ```

### If You Hit OOM
1. Stop the backend server
2. Clear CUDA cache: `python -c "import torch; torch.cuda.empty_cache()"`
3. Reduce image size or inference steps
4. Restart backend

## 3. Dependencies Management

### Backend (Python)
```bash
cd backend
pip install -r requirements.txt

# If adding new dependencies:
pip install <package>
pip freeze > requirements.txt  # Update requirements
```

**Key dependencies:**
- `torch` — PyTorch with CUDA support
- `diffusers` — HuggingFace Diffusers for SD/FLUX
- `transformers` — Model loading
- `fastapi` — API server
- `uvicorn` — ASGI server
- `websockets` — Real-time updates
- `pillow` — Image processing

### Frontend (Node.js)
```bash
cd frontend
npm install

# If adding new dependencies:
npm install <package>
npm install --save-dev <dev-package>  # For dev dependencies
```

**Key dependencies:**
- `next` — Next.js framework
- `react` — React library
- `tailwindcss` — Styling (Vercel+Figma design system)
- `@types/*` — TypeScript types

### Keeping Dependencies in Sync
1. After updating `requirements.txt` or `package.json`, reinstall dependencies
2. Restart both dev servers to pick up changes
3. If frontend dependencies change, delete `.next` folder and restart

## 4. Project Structure

```
Jenky/
├── backend/
│   ├── main.py              # FastAPI app + WebSocket + Queue
│   ├── models/
│   │   ├── __init__.py
│   │   ├── image.py         # SD/FLUX pipeline
│   │   └── video.py         # AnimateDiff pipeline (future)
│   ├── utils/
│   │   ├── __init__.py
│   │   └── storage.py       # File saving logic
│   ├── requirements.txt
│   └── .env                 # Environment variables (not in git)
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Home page
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles + Tailwind
│   ├── components/
│   │   ├── GenerationForm.tsx    # Prompt input + settings
│   │   ├── QueueStatus.tsx       # Real-time queue display
│   │   ├── ResultGallery.tsx     # Generated images grid
│   │   └── StatusBadge.tsx       # Pastel state indicators
│   ├── lib/
│   │   └── websocket.ts     # WebSocket client logic
│   ├── public/
│   │   └── fonts/           # Geist Sans + Geist Mono
│   ├── package.json
│   ├── tailwind.config.ts   # Design system tokens
│   └── tsconfig.json
├── outputs/                 # Generated images/videos (gitignored)
├── models/                  # Downloaded model weights (gitignored)
├── CLAUDE.md               # Development guidelines (this file's sibling)
├── DESIGN.md               # Design system documentation
├── AGENTS.md               # This file
└── README.md               # Project overview
```

## 5. Coding Conventions

### Backend (Python)
* Follow PEP 8 style guide
* Use type hints for function signatures:
  ```python
  def generate_image(prompt: str, steps: int = 25) -> Image.Image:
  ```
* Use `async`/`await` for I/O operations (WebSocket, file writes)
* Keep model loading logic in `models/` directory
* Keep utility functions in `utils/` directory
* Use `dataclasses` for structured data (Job, Result)

### Frontend (TypeScript/React)
* Prefer TypeScript (`.tsx`/`.ts`) for all new files
* Use functional components with hooks (no class components)
* Co-locate component-specific styles when practical
* Use Tailwind utility classes following DESIGN.md tokens
* Keep WebSocket logic in `lib/websocket.ts`
* Use `"use client"` directive for client components (Next.js App Router)

### Design System
* **Always reference DESIGN.md** when styling components
* Use Tailwind config tokens, not hardcoded values:
  ```tsx
  // ✅ DO
  <button className="bg-vercel-black text-white rounded-standard">
  
  // ❌ DON'T
  <button className="bg-gray-900 text-white rounded-md">
  ```
* Use pastel blocks functionally (lime=waiting, lilac=processing, mint=success, pink=error)
* Use shadow-as-border technique, not CSS borders

## 6. WebSocket Protocol

Jenky uses WebSocket for real-time generation updates. The protocol is defined below.

### Connection
```javascript
const ws = new WebSocket(`ws://localhost:8000/ws/${batch_id}`);
```

### Message Format (Server → Client)
```json
{
  "event": "processing" | "done" | "error",
  "job_id": "uuid",
  "batch_id": "uuid",
  "index": 2,
  "total": 5,
  "image": "base64_string",  // only on "done"
  "seed": 12345,             // only on "done"
  "error": "error message",  // only on "error"
  "is_last": false,
  "queue_position": 3
}
```

### Event Types
- `processing` — Job started, GPU working
- `done` — Job completed successfully, image ready
- `error` — Job failed, error message included

### Client Implementation
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  switch (data.event) {
    case "processing":
      updateProgress(data.index, data.total);
      break;
    case "done":
      displayImage(data.image, data.index);
      if (data.is_last) ws.close();
      break;
    case "error":
      showError(data.error, data.index);
      break;
  }
};
```

## 7. Testing Strategy

### Manual Testing Checklist
Before committing changes, verify:

**Backend:**
- [ ] Server starts without errors: `uvicorn main:app --reload`
- [ ] API docs accessible: `http://localhost:8000/docs`
- [ ] Single image generation works
- [ ] Batch generation (5 images) completes in order
- [ ] WebSocket sends all events (processing, done, error)
- [ ] Queue handles 10+ jobs without blocking
- [ ] VRAM stays under limit: `nvidia-smi` during generation
- [ ] Output files saved correctly in `outputs/` folder
- [ ] Error handling works (invalid prompt, OOM, timeout)

**Frontend:**
- [ ] Dev server starts: `npm run dev`
- [ ] Page loads at `http://localhost:3000`
- [ ] Form submission triggers backend API
- [ ] WebSocket connects and receives messages
- [ ] UI updates in real-time during generation
- [ ] Status badges show correct colors (lime→lilac→mint)
- [ ] Progress bar animates smoothly
- [ ] Generated images display in gallery
- [ ] Error states display correctly
- [ ] Responsive layout works (mobile, tablet, desktop)

### Automated Testing
* Backend: Use `pytest` for unit tests (future)
* Frontend: Use `jest` + `@testing-library/react` (future)
* For now, focus on manual testing checklist above

## 8. Common Issues & Solutions

### Issue: Frontend can't connect to backend
**Solution:**
- Check backend is running: `curl http://localhost:8000/docs`
- Check CORS settings in `main.py` allow `http://localhost:3000`
- Check firewall isn't blocking port 8000

### Issue: GPU Out of Memory (OOM)
**Solution:**
- Reduce image size (512x512 → 256x256)
- Reduce inference steps (25 → 15)
- Enable `attention_slicing()` and `xformers`
- Clear CUDA cache: `torch.cuda.empty_cache()`
- Restart backend server

### Issue: WebSocket disconnects randomly
**Solution:**
- Check backend logs for errors
- Verify WebSocket URL uses correct `batch_id`
- Add reconnection logic in frontend
- Check network stability

### Issue: HMR not working (Next.js)
**Solution:**
- Delete `.next` folder: `rm -rf .next`
- Restart dev server: `npm run dev`
- Check no `npm run build` was run accidentally
- Verify file changes are saved

### Issue: Model loading is slow
**Solution:**
- Models are downloaded on first run (5-10 minutes)
- Subsequent runs load from cache (`models/` folder)
- Use smaller models for development (SD 1.5 instead of FLUX)
- Check disk space (models are 2-10GB each)

## 9. Git Workflow

### Branches
- `main` — stable, production-ready code
- `dev` — active development
- `feature/*` — feature branches

### Commit Messages
Follow conventional commits:
```
feat: add batch generation support
fix: resolve WebSocket disconnect issue
docs: update AGENTS.md with GPU guidelines
style: apply Figma pastel blocks to status badges
refactor: extract queue logic to separate module
```

### What NOT to Commit
* `outputs/` — generated images/videos (large files)
* `models/` — downloaded model weights (very large)
* `.env` — environment variables (secrets)
* `.next/` — Next.js build artifacts
* `__pycache__/` — Python bytecode
* `node_modules/` — Node.js dependencies

These are already in `.gitignore`.

## 10. Useful Commands Recap

| Command | Purpose |
|---------|---------|
| `uvicorn main:app --reload` | Start FastAPI backend with hot-reload |
| `npm run dev` | Start Next.js frontend with HMR |
| `nvidia-smi` | Check GPU status and VRAM usage |
| `watch -n 1 nvidia-smi` | Monitor GPU in real-time |
| `curl http://localhost:8000/docs` | Check backend API docs |
| `curl http://localhost:8000/queue/status` | Check queue status |
| `pip install -r requirements.txt` | Install Python dependencies |
| `npm install` | Install Node.js dependencies |
| `rm -rf .next` | Clear Next.js cache (if HMR breaks) |
| `python -c "import torch; torch.cuda.empty_cache()"` | Clear CUDA cache |

## 11. Performance Optimization

### Backend
* Use `torch.float16` for all models (2x faster, 2x less VRAM)
* Enable `xformers` for memory-efficient attention (30% faster)
* Use `enable_attention_slicing()` to reduce VRAM peaks
* Batch size = 1 (don't generate multiple images in parallel on single GPU)
* Use `ThreadPoolExecutor(max_workers=1)` to prevent GPU contention

### Frontend
* Use Next.js Image component for optimized image loading
* Lazy load gallery images (only load visible ones)
* Debounce prompt input to avoid excessive re-renders
* Use `useMemo` and `useCallback` for expensive computations
* Compress WebSocket messages if needed (future)

## 12. Security Considerations

* **Never commit `.env` files** — use `.env.example` as template
* **Validate all user inputs** — prompts, steps, dimensions
* **Limit batch size** — max 20 images per batch to prevent abuse
* **Rate limit API endpoints** — prevent spam (future)
* **Sanitize file names** — prevent directory traversal attacks
* **Use HTTPS in production** — WebSocket over WSS

## 13. Deployment (Future)

When ready to deploy:

### Backend
* Use `gunicorn` with `uvicorn` workers for production
* Set `--workers` based on CPU cores (not GPU count)
* Use environment variables for configuration
* Set up proper logging (not just `print()`)
* Use reverse proxy (nginx) for WebSocket

### Frontend
* Run `npm run build` to create production build
* Use `npm start` or deploy to Vercel
* Set `NEXT_PUBLIC_API_URL` environment variable
* Enable static optimization where possible

### Infrastructure
* Use Docker for containerization (future)
* Use docker-compose for multi-container setup
* Mount `outputs/` and `models/` as volumes
* Use GPU-enabled Docker runtime (`nvidia-docker`)

---

Following these practices ensures that agent-assisted development workflow stays fast, reliable, and GPU-memory-safe. When in doubt, restart the dev server rather than running production builds, and always monitor GPU memory during generation.

**Project-specific success criteria:** GPU memory stays stable, queue never deadlocks, WebSocket never drops messages, UI never freezes during generation, HMR works consistently.
