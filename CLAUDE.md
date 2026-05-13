# CLAUDE.md

Behavioral guidelines for Jenky project - AI-powered local image/video generation app.

**Project Context:** Jenky is a self-hosted AI generation platform that replaces ComfyUI/N8N with a clean, developer-focused interface. Built with FastAPI backend + Next.js frontend, supporting batch generation with real-time WebSocket progress tracking.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

**Jenky-specific:**
- When adding new AI models, verify VRAM requirements first
- When modifying queue logic, consider race conditions
- When changing WebSocket protocol, document the message format
- GPU memory optimization always takes priority over speed

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

**Jenky-specific:**
- Don't add model switching UI until batch generation works
- Don't implement LoRA support until base SD pipeline is stable
- Don't create config files for hardcoded values used once
- Queue system should be simple asyncio.Queue, not Redis/Celery unless needed

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

**Jenky-specific:**
- When fixing WebSocket, don't refactor the entire FastAPI structure
- When optimizing inference, don't rewrite the queue system
- When updating UI components, don't redesign the entire layout
- Match the Vercel+Figma design system - don't introduce new patterns

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**Jenky-specific verification criteria:**
- "Add batch generation" → "Submit 5 jobs, verify all 5 complete in order, check WebSocket sends 5 'done' events"
- "Optimize VRAM" → "Run generation, check nvidia-smi shows <8GB usage, verify output quality unchanged"
- "Fix queue blocking" → "Submit 10 jobs, verify UI stays responsive, check all jobs complete"
- "Implement video generation" → "Generate 16-frame video, verify MP4 exports, check file size <50MB"

## 5. Jenky-Specific Patterns

### Backend (FastAPI + Diffusers)

**Model Loading:**
```python
# ✅ DO: Lazy load with memory optimization
def get_pipeline():
    global _pipe
    if _pipe is None:
        _pipe = StableDiffusionPipeline.from_pretrained(
            "runwayml/stable-diffusion-v1-5",
            torch_dtype=torch.float16
        ).to("cuda")
        _pipe.enable_attention_slicing()
        _pipe.enable_xformers_memory_efficient_attention()
    return _pipe

# ❌ DON'T: Load on every request
def generate(prompt):
    pipe = StableDiffusionPipeline.from_pretrained(...)  # SLOW!
```

**Queue Pattern:**
```python
# ✅ DO: Single worker, FIFO queue
job_queue: asyncio.Queue[GenerationJob] = asyncio.Queue()
executor = ThreadPoolExecutor(max_workers=1)  # Sequential

# ❌ DON'T: Multiple workers without GPU locking
executor = ThreadPoolExecutor(max_workers=4)  # OOM!
```

**WebSocket Updates:**
```python
# ✅ DO: Send progress immediately
await ws.send_text(json.dumps({
    "event": "processing",
    "index": 2,
    "total": 5,
    "job_id": job.job_id
}))

# ❌ DON'T: Buffer updates
updates.append(...)  # User sees nothing until batch done
```

### Frontend (Next.js + Tailwind)

**Design System:**
```tsx
// ✅ DO: Use design tokens from DESIGN.md
<button className="bg-vercel-black text-white rounded-pill shadow-border">
  Generate
</button>

// ❌ DON'T: Hardcode colors
<button className="bg-gray-900 text-white rounded-full border">
```

**WebSocket Handling:**
```tsx
// ✅ DO: Handle all event types
ws.onmessage = (e) => {
  const data = JSON.parse(e.data);
  if (data.event === "processing") updateProgress(data);
  if (data.event === "done") displayImage(data);
  if (data.event === "error") showError(data);
};

// ❌ DON'T: Assume success only
ws.onmessage = (e) => {
  displayImage(e.data);  // Breaks on errors
};
```

## 6. Development Workflow

**Always use `npm run dev`** for Next.js - NEVER `npm run build` during development (breaks HMR).

**Before committing:**
1. Run backend: `uvicorn main:app --reload`
2. Test generation: Submit 3 jobs, verify all complete
3. Check VRAM: `nvidia-smi` should show stable usage
4. Test WebSocket: Open DevTools, verify messages received
5. Check outputs folder: Verify files saved correctly

**GPU Memory Management:**
- Always use `torch.float16` for inference
- Enable `attention_slicing()` and `xformers` if available
- Clear CUDA cache between model switches: `torch.cuda.empty_cache()`
- Monitor VRAM with `nvidia-smi` during development

## 7. Error Handling Philosophy

**Only handle errors that can actually happen:**

```python
# ✅ DO: Handle real errors
try:
    image = pipe(prompt, ...).images[0]
except torch.cuda.OutOfMemoryError:
    torch.cuda.empty_cache()
    raise HTTPException(503, "GPU out of memory")

# ❌ DON'T: Handle impossible errors
try:
    image = pipe(prompt, ...).images[0]
except ValueError:  # pipe() never raises ValueError
    pass
```

**User-facing errors should be actionable:**
- ✅ "GPU out of memory. Try reducing image size or steps."
- ❌ "Error: CUDA OOM"

## 8. Testing Strategy

**Manual testing checklist:**
- [ ] Single image generation works
- [ ] Batch (5 images) completes in order
- [ ] WebSocket sends all events (processing, done, error)
- [ ] Queue handles 10+ jobs without blocking
- [ ] VRAM stays under limit during generation
- [ ] Output files saved with correct naming
- [ ] UI updates in real-time during generation
- [ ] Error states display correctly

**Don't write tests for:**
- Diffusers library behavior (trust the library)
- GPU hardware limits (environment-specific)
- WebSocket protocol (trust FastAPI)

**Do write tests for:**
- Queue ordering logic
- Job state transitions
- Batch ID generation
- File naming conventions

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

**Project-specific success:** GPU memory stays stable, queue never deadlocks, WebSocket never drops messages, UI never freezes during generation.
