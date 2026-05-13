<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# ê ví dụ bây giờ tôi muốn chạy AI tạo ảnh tạo video nhưng không dùng comfyui hay n8n mà tự code 1 app local thì cần làm những gì code cần có những gì

Đây là **roadmap đầy đủ** để tự code một local app tạo ảnh/video AI mà không cần ComfyUI hay N8N.

***

## Tổng quan kiến trúc

Một app local AI tạo ảnh/video tự code gồm 3 lớp chính: **Backend inference** (chạy model), **API server** (expose endpoint), và **Frontend UI** (giao diện người dùng). Ba lớp này có thể viết riêng hoặc gộp vào một app tùy stack.

***

## Backend: Inference Engine

Đây là phần quan trọng nhất. Dùng thư viện **🤗 Diffusers** của HuggingFace — đây là cách clean nhất để load và chạy model mà không cần ComfyUI.[^1_1]

```python
# pip install diffusers transformers torch accelerate
from diffusers import StableDiffusionPipeline
import torch

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16
).to("cuda")  # hoặc "cpu" nếu không có GPU

image = pipe(
    prompt="a cyberpunk city at night, cinematic",
    num_inference_steps=25,
    guidance_scale=7.5
).images[^1_0]

image.save("output.png")
```

**Models nên dùng (2025-2026):**


| Model | Use case | VRAM cần |
| :-- | :-- | :-- |
| FLUX.1-dev / FLUX.1-schnell | Ảnh chất lượng cao, state-of-the-art | 12GB+ |
| SDXL (Stable Diffusion XL) | Ảnh 1024×1024, cân bằng | 8GB |
| SD 1.5 / SD 2.1 | Nhẹ, nhanh, phổ biến | 4-6GB |
| CogVideoX / AnimateDiff | Video generation | 16GB+ |
| Wan2.1 | Video generation mới nhất | 8-16GB |


***

## API Server

Wrap inference bằng **FastAPI** để expose REST endpoint. Đây là chuẩn cho production local app.[^1_2]

```python
# pip install fastapi uvicorn
from fastapi import FastAPI
from pydantic import BaseModel
import base64, io

app = FastAPI()

class GenerateRequest(BaseModel):
    prompt: str
    steps: int = 25
    width: int = 512
    height: int = 512
    negative_prompt: str = ""

@app.post("/generate/image")
async def generate_image(req: GenerateRequest):
    image = pipe(
        prompt=req.prompt,
        negative_prompt=req.negative_prompt,
        num_inference_steps=req.steps,
        width=req.width,
        height=req.height
    ).images[^1_0]
    
    buf = io.BytesIO()
    image.save(buf, format="PNG")
    img_b64 = base64.b64encode(buf.getvalue()).decode()
    return {"image": img_b64, "format": "png"}

# Run: uvicorn main:app --host 0.0.0.0 --port 8000
```


***

## Frontend UI

Bạn có nhiều lựa chọn tùy stack:

- **Gradio** — nhanh nhất để prototype, built-in cho AI apps, 5 dòng code có UI
- **Streamlit** — tương tự Gradio, Python-only
- **Next.js / React** — nếu muốn UI đẹp, production-grade, gọi API FastAPI
- **Tauri/Electron** — nếu muốn desktop app đóng gói (.exe)

```python
# Gradio — nhanh nhất
import gradio as gr

def generate(prompt, steps):
    result = pipe(prompt, num_inference_steps=steps).images[^1_0]
    return result

gr.Interface(
    fn=generate,
    inputs=[gr.Textbox(label="Prompt"), gr.Slider(1, 50, value=25)],
    outputs=gr.Image()
).launch()
```


***

## Những thành phần cần có trong code

**Core dependencies:**

```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
pip install diffusers transformers accelerate safetensors
pip install fastapi uvicorn pillow
pip install gradio  # hoặc streamlit
```

**Tính năng nên implement:**

- **Model loading** với memory optimization: `enable_attention_slicing()`, `enable_xformers_memory_efficient_attention()`
- **Async generation queue** — tránh timeout khi generate lâu (dùng `asyncio` hoặc Celery)
- **Output management** — lưu ảnh vào folder theo ngày, metadata JSON
- **Prompt history** — lưu log các prompt đã dùng
- **LoRA support** — load thêm LoRA weights tùy chỉnh style
- **img2img pipeline** — tạo ảnh từ ảnh có sẵn

***

## Stack cho Video Generation

Video generation phức tạp hơn, cần thêm:

```python
# AnimateDiff / CogVideoX example
from diffusers import AnimateDiffPipeline, MotionAdapter
import torch

adapter = MotionAdapter.from_pretrained("guoyww/animatediff-motion-adapter-v1-5-2")
pipe = AnimateDiffPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    motion_adapter=adapter,
    torch_dtype=torch.float16
).to("cuda")

frames = pipe(
    prompt="a dog running on the beach",
    num_frames=16,
    num_inference_steps=20
).frames[^1_0]

# Export to GIF/MP4
from diffusers.utils import export_to_video
export_to_video(frames, "output.mp4", fps=8)
```


***

## Gợi ý kiến trúc project

```
ai-gen-app/
├── backend/
│   ├── main.py          # FastAPI server
│   ├── models/
│   │   ├── image.py     # SD/FLUX pipeline
│   │   └── video.py     # AnimateDiff/CogVideo pipeline
│   └── utils/
│       └── storage.py   # Save output files
├── frontend/
│   └── app/             # Next.js hoặc React
├── outputs/             # Generated images/videos
├── models/              # Downloaded model weights
└── requirements.txt
```

**Lưu ý quan trọng về hardware:** FLUX.1 cần 12GB+ VRAM, SD 1.5 chỉ cần 4-6GB. Nếu không có GPU mạnh, dùng `torch_dtype=torch.float16` + `enable_attention_slicing()` để giảm VRAM. Với CPU-only, LocalAI có backend C++ nhẹ hơn là lựa chọn tốt.[^1_3][^1_4]
<span style="display:none">[^1_10][^1_11][^1_12][^1_13][^1_14][^1_15][^1_5][^1_6][^1_7][^1_8][^1_9]</span>

<div align="center">⁂</div>

[^1_1]: https://docs.beam.cloud/examples/stable-diffusion-gpu

[^1_2]: https://www.imaginepro.ai/blog/2025/7/local-ai-image-generator-guide

[^1_3]: https://localai.io/features/image-generation/

[^1_4]: https://pinggy.io/blog/best_free_open_source_ai_image_generators_to_self_host/

[^1_5]: https://zenn.dev/taku_sid/articles/20250403_image_api?locale=en

[^1_6]: https://github.com/FurkanGozukara/Stable-Diffusion/wiki/The-Secret-to-FREE-Local-AI-Image-Generation-is-Finally-Here

[^1_7]: https://www.reddit.com/r/StableDiffusion/comments/1l0q7hq/getting_back_into_ai_image_generation_where/

[^1_8]: https://www.promptus.ai/blog/5-alternatives-to-comfyui

[^1_9]: https://www.bentoml.com/blog/a-guide-to-open-source-image-generation-models

[^1_10]: https://gist.github.com/ayan4m1/92e3e186a0f5f1fe50baf4475319e32f

[^1_11]: https://www.reddit.com/r/StableDiffusion/comments/1oolv15/alternatives_to_comfyui_that_are_less_messy/

[^1_12]: https://localaimaster.com/models/best-ai-python-development

[^1_13]: https://kb.stability.ai/knowledge-base/self-hosting-101-deploying-stable-diffusion-models

[^1_14]: https://www.kdnuggets.com/top-5-open-source-video-generation-models

[^1_15]: https://docs.e2enetworks.com/tir/inference/Tutorials/stable_diffusion_inference.html


---

# ví dụ 1 prompt nhưng tôi có thể custom số lượng video cần tạo được không kiểu xếp hàng á cái này xong tới cái kia

Được! Đây là implementation **đầy đủ** với queue system — 1 prompt, tạo N videos/images xếp hàng tuần tự, có real-time progress tracking.

***

## Cách hoạt động

Pattern dùng là **Producer → Queue → Worker**. User submit job → job vào queue → worker lấy từng job ra xử lý tuần tự → trả kết quả về qua WebSocket real-time.[^2_1]

```
User (1 prompt, count=5)
        │
        ▼
   [Job Producer]  ──push 5 jobs──▶  [asyncio.Queue]
                                            │
                                     pop 1 job at a time
                                            │
                                            ▼
                                     [Worker Thread]  ──▶  Generate
                                            │
                                            ▼
                                    WebSocket broadcast
                                    (progress: 1/5, 2/5...)
```


***

## Code hoàn chỉnh

### `main.py` — FastAPI + Queue + WebSocket

```python
import asyncio
import uuid
import io
import base64
import json
from dataclasses import dataclass, field
from typing import Optional
from concurrent.futures import ThreadPoolExecutor

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Models ──────────────────────────────────────────────
@dataclass
class GenerationJob:
    job_id: str
    batch_id: str          # nhóm các job cùng 1 request
    index: int             # số thứ tự trong batch (1, 2, 3...)
    total: int             # tổng số job trong batch
    prompt: str
    negative_prompt: str = ""
    steps: int = 25
    width: int = 512
    height: int = 512
    seed: int = -1         # -1 = random

@dataclass  
class JobResult:
    job_id: str
    batch_id: str
    index: int
    total: int
    status: str            # "processing" | "done" | "error"
    image_b64: Optional[str] = None
    error: Optional[str] = None
    seed_used: int = 0

# ── Request Schema ───────────────────────────────────────
class BatchRequest(BaseModel):
    prompt: str
    negative_prompt: str = ""
    count: int = 1         # ← số lượng muốn tạo
    steps: int = 25
    width: int = 512
    height: int = 512
    seed: int = -1         # -1 = random mỗi cái

# ── App Setup ────────────────────────────────────────────
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

job_queue: asyncio.Queue[GenerationJob] = asyncio.Queue()
active_websockets: dict[str, WebSocket] = {}  # batch_id → ws
executor = ThreadPoolExecutor(max_workers=1)   # 1 worker = tuần tự

# ── Pipeline Loader ───────────────────────────────────────
_pipe = None

def get_pipeline():
    global _pipe
    if _pipe is None:
        from diffusers import StableDiffusionPipeline
        import torch
        print("Loading model... (first time only)")
        _pipe = StableDiffusionPipeline.from_pretrained(
            "runwayml/stable-diffusion-v1-5",
            torch_dtype=torch.float16
        ).to("cuda")
        _pipe.enable_attention_slicing()
    return _pipe

# ── Generation Worker ─────────────────────────────────────
def run_generation(job: GenerationJob) -> JobResult:
    """Chạy trong ThreadPoolExecutor (blocking OK trong thread)"""
    import torch, random
    
    pipe = get_pipeline()
    
    # Xử lý seed
    seed = job.seed if job.seed != -1 else random.randint(0, 2**32 - 1)
    generator = torch.Generator("cuda").manual_seed(seed)
    
    try:
        result = pipe(
            prompt=job.prompt,
            negative_prompt=job.negative_prompt,
            num_inference_steps=job.steps,
            width=job.width,
            height=job.height,
            generator=generator,
        ).images[^2_0]
        
        # Convert sang base64
        buf = io.BytesIO()
        result.save(buf, format="PNG")
        img_b64 = base64.b64encode(buf.getvalue()).decode()
        
        # Lưu file ra disk
        result.save(f"outputs/{job.batch_id}_{job.index}.png")
        
        return JobResult(
            job_id=job.job_id,
            batch_id=job.batch_id,
            index=job.index,
            total=job.total,
            status="done",
            image_b64=img_b64,
            seed_used=seed
        )
    except Exception as e:
        return JobResult(
            job_id=job.job_id,
            batch_id=job.batch_id,
            index=job.index,
            total=job.total,
            status="error",
            error=str(e)
        )

# ── Queue Worker Loop ─────────────────────────────────────
async def queue_worker():
    """Chạy mãi mãi, lấy job từ queue và xử lý tuần tự"""
    loop = asyncio.get_event_loop()
    print("Queue worker started, waiting for jobs...")
    
    while True:
        job = await job_queue.get()  # ← BLOCK cho tới khi có job
        
        # Notify client: đang xử lý
        ws = active_websockets.get(job.batch_id)
        if ws:
            await ws.send_text(json.dumps({
                "event": "processing",
                "index": job.index,
                "total": job.total,
                "job_id": job.job_id,
                "queue_position": job_queue.qsize()  # còn bao nhiêu trong queue
            }))
        
        # Chạy generation trong thread (không block event loop)
        result = await loop.run_in_executor(executor, run_generation, job)
        
        # Gửi kết quả về WebSocket
        if ws:
            try:
                await ws.send_text(json.dumps({
                    "event": result.status,   # "done" hoặc "error"
                    "index": result.index,
                    "total": result.total,
                    "job_id": result.job_id,
                    "image": result.image_b64,
                    "seed": result.seed_used,
                    "error": result.error,
                    "is_last": result.index == result.total,  # batch hoàn tất chưa
                }))
            except Exception:
                pass  # WebSocket đã đóng
        
        job_queue.task_done()

# ── API Endpoints ─────────────────────────────────────────
@app.post("/generate/batch")
async def submit_batch(req: BatchRequest):
    """Tạo N jobs và đẩy vào queue"""
    batch_id = str(uuid.uuid4())
    count = min(req.count, 20)  # giới hạn tối đa 20
    
    jobs = []
    for i in range(1, count + 1):
        job = GenerationJob(
            job_id=str(uuid.uuid4()),
            batch_id=batch_id,
            index=i,
            total=count,
            prompt=req.prompt,
            negative_prompt=req.negative_prompt,
            steps=req.steps,
            width=req.width,
            height=req.height,
            seed=req.seed,
        )
        await job_queue.put(job)  # ← đẩy vào queue
        jobs.append(job.job_id)
    
    return {
        "batch_id": batch_id,
        "count": count,
        "queue_depth": job_queue.qsize(),
        "job_ids": jobs,
        # Client dùng batch_id này để kết nối WebSocket
        "ws_url": f"ws://localhost:8000/ws/{batch_id}"
    }

@app.get("/queue/status")
async def queue_status():
    """Xem queue hiện tại có bao nhiêu job"""
    return {"pending_jobs": job_queue.qsize()}

# ── WebSocket ─────────────────────────────────────────────
@app.websocket("/ws/{batch_id}")
async def websocket_endpoint(websocket: WebSocket, batch_id: str):
    await websocket.accept()
    active_websockets[batch_id] = websocket
    try:
        await websocket.receive_text()  # giữ kết nối
    except WebSocketDisconnect:
        pass
    finally:
        active_websockets.pop(batch_id, None)

# ── Startup ───────────────────────────────────────────────
@app.on_event("startup")
async def startup():
    import os
    os.makedirs("outputs", exist_ok=True)
    asyncio.create_task(queue_worker())  # khởi động worker khi app start

# Run: uvicorn main:app --reload
```


***

### Frontend: Gọi API + lắng nghe WebSocket

```javascript
async function generateBatch(prompt, count) {
    // 1. Submit batch → nhận batch_id
    const res = await fetch("http://localhost:8000/generate/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, count, steps: 25 })
    });
    const { batch_id, ws_url } = await res.json();

    // 2. Kết nối WebSocket để nhận real-time progress
    const ws = new WebSocket(ws_url);
    
    ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        
        if (data.event === "processing") {
            console.log(`⏳ Đang tạo ảnh ${data.index}/${data.total}...`);
            updateProgressBar(data.index, data.total);
        }
        
        if (data.event === "done") {
            console.log(`✅ Ảnh ${data.index}/${data.total} hoàn tất (seed: ${data.seed})`);
            displayImage(data.image, data.index);
            
            if (data.is_last) {
                console.log("🎉 Batch hoàn tất!");
                ws.close();
            }
        }
        
        if (data.event === "error") {
            console.error(`❌ Lỗi ảnh ${data.index}: ${data.error}`);
        }
    };
}

// Gọi: tạo 5 ảnh từ 1 prompt
generateBatch("a sunset over mountains, oil painting", 5);
```


***

## Luồng hoạt động thực tế

```
POST /generate/batch  { prompt: "...", count: 5 }
        │
        ├── Tạo batch_id: "abc-123"
        ├── Push 5 jobs vào queue  [job1, job2, job3, job4, job5]
        └── Return { batch_id: "abc-123", ws_url: "ws://.../ws/abc-123" }

Client kết nối ws://localhost:8000/ws/abc-123
        │
Queue worker chạy tuần tự:
  → job1: send "processing 1/5" → generate → send "done 1/5" + image
  → job2: send "processing 2/5" → generate → send "done 2/5" + image
  → ...
  → job5: send "done 5/5" + { is_last: true }

Client nhận từng ảnh ngay khi xong, không cần chờ cả batch
```


***

## Điểm mấu chốt

- **`asyncio.Queue`** đảm bảo FIFO — job nào vào trước ra trước[^2_1]
- **`ThreadPoolExecutor(max_workers=1)`** — chỉ 1 worker để tránh OOM GPU, generate tuần tự
- **`run_in_executor`** — chạy blocking code (inference) trong thread mà không block event loop của FastAPI[^2_2]
- **WebSocket per batch_id** — mỗi batch có 1 kênh riêng, client nhận ảnh streaming ngay khi từng cái xong thay vì chờ hết batch
<span style="display:none">[^2_10][^2_3][^2_4][^2_5][^2_6][^2_7][^2_8][^2_9]</span>

<div align="center">⁂</div>

[^2_1]: https://docs.python.org/3/library/asyncio-queue.html

[^2_2]: https://oneuptime.com/blog/post/2026-01-30-python-asyncio-queues/view

[^2_3]: https://docs.python.org/zh-cn/dev/library/asyncio-queue.html

[^2_4]: https://github.com/hussein-awala/async-batcher

[^2_5]: https://gist.github.com/showa-yojyo/4ed200d4c41f496a45a7af2612912df3

[^2_6]: https://gist.github.com/leplatrem/2165f81da1b54001c4a6d47ea390b6f9

[^2_7]: https://docs.python.domainunion.de/3/library/asyncio-queue.html

[^2_8]: https://gist.github.com/1st1/f110d5e2ade94e679c4442e9b6d117e1

[^2_9]: https://www.dataleadsfuture.com/unleashing-the-power-of-python-asyncios-queue/

[^2_10]: https://superfastpython.com/asyncio-queue/


---
