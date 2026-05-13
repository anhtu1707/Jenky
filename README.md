# Jenky - AI Social Media Management Platform

**Self-hosted AI platform for social media content creation and management**

A comprehensive platform combining AI image/video generation with social media management. Built with FastAPI backend + Next.js frontend, featuring batch generation, real-time progress tracking, and AI-powered content scheduling.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Phase](https://img.shields.io/badge/phase-social%20media%20integration-blue)

---

## Features

### Content Creation
- 🎨 **AI Image Generation** - Stable Diffusion 1.5, SDXL support
- 🎬 **AI Video Generation** - Coming soon
- 🔄 **Batch Processing** - 1 prompt → N images sequentially
- 📊 **Real-time Progress** - WebSocket updates with pastel state indicators
- 🎯 **Queue Management** - FIFO ordering, never deadlocks
- 💾 **Smart Storage** - Auto-save with metadata JSON

### Social Media Management
- 📱 **Multi-Platform Support** - Facebook, Twitter, Instagram, LinkedIn
- ✍️ **Post Management** - Create, edit, publish, and delete posts
- 📅 **AI-Powered Scheduling** - Optimal posting times based on audience activity
- 🤖 **AI Assistant** - Chat interface with tool calling for content creation
- 📈 **Engagement Optimization** - AI suggests best times to post
- 🔗 **OAuth Integration** - Secure platform authentication

### UI/UX
- 🎨 **Beautiful Design** - Vercel+Figma design system
- 🖼️ **Responsive Layout** - Works on desktop, tablet, mobile
- ⌨️ **Keyboard Shortcuts** - Ctrl+Enter to submit
- 📜 **History Management** - Prompt history and generation logs
- 📥 **Batch Operations** - Download all, clear gallery
- 🔍 **Lazy Loading** - Performance optimized

---

## Tech Stack

**Backend:**
- FastAPI + Uvicorn
- PyTorch + Diffusers (Stable Diffusion)
- asyncio.Queue for job management
- WebSocket for real-time updates
- OAuth authentication for social platforms

**Frontend:**
- Next.js 14 with App Router
- TypeScript + Tailwind CSS
- Lucide React icons (no emojis)
- Real-time WebSocket client
- localStorage for client-side persistence

**AI Models:**
- Stable Diffusion 1.5 (4-6GB VRAM)
- Stable Diffusion XL (8GB VRAM)
- FLUX.1-schnell (12GB+ VRAM) - temporarily disabled

---

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 18+
- NVIDIA GPU with 8GB+ VRAM (recommended)
- Git

### Automated Setup (Windows)

```bash
# 1. Install dependencies
install.bat

# 2. Start backend (Terminal 1)
start-backend.bat

# 3. Start frontend (Terminal 2)
start-frontend.bat
```

### Manual Setup

**Backend:**
```bash
cd backend
py -m pip install -r requirements.txt
py -m uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`

---

## Project Structure

```
Jenky/
├── backend/
│   ├── main.py                 # FastAPI app with all endpoints
│   ├── core/                   # Queue, WebSocket, schemas
│   ├── models/                 # AI models (SD15, SDXL)
│   ├── social/                 # Social media management
│   │   ├── auth.py            # OAuth authentication
│   │   ├── posts.py           # Post management
│   │   ├── schedule.py        # AI scheduling
│   │   └── assistant.py       # AI assistant with tool calling
│   ├── utils/                  # Storage, GPU monitoring
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── page.tsx           # Main page with tab routing
│   │   └── layout.tsx         # Root layout
│   ├── components/
│   │   ├── Sidebar.tsx        # Collapsible navigation
│   │   ├── GenerationForm.tsx # Image generation
│   │   ├── GenerateVideoTab.tsx # Video generation (placeholder)
│   │   ├── PostsTab.tsx       # Post management with API
│   │   ├── ScheduleTab.tsx    # AI scheduling with API
│   │   ├── AIAssistantTab.tsx # AI chat with API
│   │   ├── HistoryTab.tsx     # Generation history
│   │   └── SettingsTab.tsx    # User settings
│   ├── lib/
│   │   ├── api.ts             # Image generation API
│   │   ├── social-api.ts      # Social media API
│   │   ├── websocket.ts       # WebSocket client
│   │   └── types.ts           # TypeScript interfaces
│   └── package.json
├── outputs/                    # Generated images (gitignored)
├── models/                     # Model weights (gitignored)
├── CLAUDE.md                   # Development guidelines
├── DESIGN.md                   # Design system
└── README.md
```

---

## API Documentation

### Image Generation

**Health Check**
```bash
GET /health
```

**Generate Batch**
```bash
POST /generate/batch
Content-Type: application/json

{
  "prompt": "a beautiful sunset",
  "count": 5,
  "steps": 25,
  "model": "sd15"
}
```

**Queue Status**
```bash
GET /queue/status
```

**WebSocket Progress**
```bash
WS /ws/{batch_id}
```

### Social Media Management

**Get OAuth URL**
```bash
GET /social/auth/{platform}
# Returns: {"auth_url": "https://...", "platform": "facebook"}
```

**List Connections**
```bash
GET /social/connections
# Returns: {"connections": [{"platform": "facebook", "connected": true}]}
```

**Create Post**
```bash
POST /social/posts
Content-Type: application/json

{
  "platform": "facebook",
  "content": "Hello world!",
  "media_urls": []
}
```

**List Posts**
```bash
GET /social/posts?platform=facebook&status=draft
```

**Publish Post**
```bash
POST /social/posts/{post_id}/publish
```

**Schedule Post with AI**
```bash
POST /social/schedule
Content-Type: application/json

{
  "platform": "facebook",
  "content": "Scheduled post",
  "auto_schedule": true
}
```

**Get AI Scheduling Suggestions**
```bash
GET /social/schedule/suggestions?platform=facebook
# Returns optimal posting times with engagement scores
```

**Chat with AI Assistant**
```bash
POST /social/assistant
Content-Type: application/json

{
  "message": "Generate an image of a sunset and create a Facebook post"
}
# Returns: {"message": "...", "tool_calls": [...], "suggestions": [...]}
```

---

## Development Status

### ✅ Phase 1-6: Core Platform (Complete)
- [x] Backend foundation with FastAPI
- [x] Queue system + WebSocket
- [x] Multi-model support (SD15, SDXL)
- [x] Frontend with Next.js
- [x] Full integration
- [x] Polish + optimization

### ✅ Phase 7: Social Media Platform (Complete)
- [x] Backend social module (auth, posts, schedule, assistant)
- [x] 15+ social media API endpoints
- [x] Frontend social API client
- [x] PostsTab with API integration
- [x] ScheduleTab with AI suggestions
- [x] AIAssistantTab with chat interface
- [x] Collapsible sidebar navigation

### 🚧 Phase 8: Integration & Testing (In Progress)
- [x] Wire up all tabs with APIs
- [x] Backend imports successfully
- [ ] End-to-end testing
- [ ] OAuth flow implementation
- [ ] Database migration (in-memory → PostgreSQL/SQLite)
- [ ] LLM integration for AI assistant

### 📋 Future Phases
- [ ] Video generation backend
- [ ] Real OAuth implementation
- [ ] Post analytics dashboard
- [ ] Multi-user authentication
- [ ] LoRA support for custom models

---

## Testing

**Backend:**
```bash
# Health check
curl http://localhost:8000/health

# Test image generation
curl -X POST http://localhost:8000/generate/batch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "a cat", "count": 1, "model": "sd15"}'

# Test social endpoints
curl http://localhost:8000/social/connections
curl http://localhost:8000/social/posts
```

**Frontend:**
- Open `http://localhost:3000`
- Test all sidebar tabs
- Check browser console for errors
- Test image generation flow
- Test social media tabs (placeholder data)

---

## Design System

Jenky uses a custom design system combining:
- **Vercel's monochrome precision** - Black (#171717) + White (#ffffff)
- **Figma's pastel blocks** - State indicators (lime, lilac, mint, pink)
- **Lucide icons** - Professional, no emojis
- **Shadow-as-border** - No CSS borders, only box-shadow
- **Collapsible sections** - Organized navigation

See [DESIGN.md](DESIGN.md) for full specification.

---

## Troubleshooting

### Backend Issues

**Import Error: FluxPipeline**
- FLUX model temporarily disabled due to diffusers version compatibility
- Use SD15 or SDXL instead
- Will be re-enabled after diffusers update

**CUDA Out of Memory**
- Reduce image size or batch count
- Use SD15 instead of SDXL (requires less VRAM)
- Close other GPU applications
- Monitor with `nvidia-smi`

**xFormers Warning**
- Optional optimization, can be ignored
- Install matching xformers version if needed

### Frontend Issues

**API Connection Failed**
- Ensure backend is running on port 8000
- Check CORS settings in backend
- Verify `NEXT_PUBLIC_API_URL` in frontend

**WebSocket Disconnected**
- Backend may have crashed
- Check backend logs
- Restart backend server

**Tabs Not Loading**
- Check browser console for errors
- Verify API endpoints are accessible
- Clear browser cache and reload

---

## Configuration

**Backend `.env`:**
```env
CORS_ORIGINS=http://localhost:3000
OUTPUTS_DIR=../outputs

# Social Media OAuth (optional)
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
TWITTER_API_KEY=your_api_key
TWITTER_API_SECRET=your_api_secret
INSTAGRAM_CLIENT_ID=your_client_id
INSTAGRAM_CLIENT_SECRET=your_client_secret
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_client_secret
```

**Frontend `.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Contributing

This is a personal project. Development guidelines:
- Follow [CLAUDE.md](CLAUDE.md) for coding patterns
- Use `npm run dev` for frontend (never `npm run build` during development)
- Use `py -m uvicorn main:app --reload` for backend
- Monitor GPU with `nvidia-smi` during development
- Test each feature before committing

---

## License

MIT

---

## Roadmap

**Completed:**
- ✅ AI image generation (SD15, SDXL)
- ✅ Batch processing with queue
- ✅ Real-time WebSocket updates
- ✅ Social media management structure
- ✅ AI assistant framework
- ✅ Post scheduling system

**In Progress:**
- 🚧 OAuth integration
- 🚧 Database migration
- 🚧 LLM integration for AI assistant

**Planned:**
- 📋 Video generation (Stable Video Diffusion)
- 📋 Post analytics and insights
- 📋 Multi-user authentication
- 📋 LoRA support
- 📋 Image editing and inpainting
- 📋 Content calendar view
- 📋 Automated posting workflows

---

**Last Updated:** 2026-05-13
