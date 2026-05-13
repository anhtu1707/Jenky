# Jenky Backend

Backend server for Jenky - Local AI Image Generation Platform.

## Setup

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env if needed
```

3. **Run server:**
```bash
uvicorn main:app --reload
```

Server will start at `http://localhost:8000`

## API Documentation

Interactive API docs available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Endpoints

### Health Check
```bash
GET /health
```

Returns server status, GPU info, and available models.

### Generate Single Image (Phase 1 - Testing)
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

### Generate Batch (Phase 2 - Main Feature)
```bash
POST /generate/batch
Content-Type: application/json

{
  "prompt": "a beautiful sunset over mountains",
  "negative_prompt": "blurry, low quality",
  "count": 5,
  "steps": 25,
  "width": 512,
  "height": 512,
  "seed": -1,
  "model": "sd15"
}

# Returns:
{
  "batch_id": "uuid",
  "count": 5,
  "queue_depth": 5,
  "job_ids": ["uuid1", "uuid2", ...],
  "ws_url": "ws://localhost:8000/ws/{batch_id}"
}
```

### WebSocket Connection
```javascript
const ws = new WebSocket("ws://localhost:8000/ws/{batch_id}");

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.event === "processing") {
    console.log(`Processing ${data.index}/${data.total}...`);
  }
  
  if (data.event === "done") {
    console.log(`Done ${data.index}/${data.total}`);
    // data.image contains base64 encoded image
    // data.seed contains seed used
  }
  
  if (data.event === "error") {
    console.error(`Error: ${data.error}`);
  }
};
```

### Queue Status
```bash
GET /queue/status
```

### List Models
```bash
GET /models/list
```

## Testing

### Phase 1: Single Generation
```bash
# Health check
curl http://localhost:8000/health

# Generate single image
curl -X POST http://localhost:8000/generate/single \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a cat", "steps": 20, "model": "sd15"}'

# Check outputs folder
ls ../outputs/
```

### Phase 2: Batch Generation
```bash
# Generate batch of 5 images
curl -X POST http://localhost:8000/generate/batch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a dog running on beach", "count": 5, "steps": 20, "model": "sd15"}'

# Returns batch_id and ws_url
# Connect to WebSocket to see real-time progress

# Check queue status
curl http://localhost:8000/queue/status

# Check outputs folder (should have 5 images)
ls ../outputs/
```

### WebSocket Testing (using wscat)
```bash
# Install wscat
npm install -g wscat

# Connect to WebSocket (replace {batch_id} with actual ID)
wscat -c ws://localhost:8000/ws/{batch_id}

# You'll see real-time events:
# {"event": "processing", "index": 1, "total": 5, ...}
# {"event": "done", "index": 1, "total": 5, "image": "base64...", "seed": 12345}
# ... (repeat for all 5)
```

## GPU Monitoring

```bash
# Monitor VRAM usage
watch -n 1 nvidia-smi
```

## Implementation Status

### ✅ Phase 1: Backend Foundation (Complete)
- [x] FastAPI server with CORS
- [x] SD 1.5 pipeline with memory optimization
- [x] Single image generation endpoint
- [x] File storage with metadata
- [x] GPU monitoring utilities

### ✅ Phase 2: Queue System + WebSocket (Complete)
- [x] asyncio.Queue implementation
- [x] WebSocket endpoint for real-time updates
- [x] Batch generation endpoint
- [x] Sequential job processing with ThreadPoolExecutor
- [x] Real-time progress broadcasting

### ✅ Phase 3: Multi-Model Support (Complete)
- [x] SDXL pipeline
- [x] FLUX pipeline
- [x] Model switching logic
- [x] CUDA cache clearing between models

### 📋 Phase 4: Frontend Foundation (Next)
- [ ] Next.js setup
- [ ] Tailwind config with design tokens
- [ ] UI components
