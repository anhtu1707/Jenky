# Jenky - Local AI Generation Platform

Self-hosted AI image and video generation platform with social media integration.

## Features

- **Image Generation**: Stable Diffusion 1.5, SDXL, FLUX support
- **Video Generation**: Stable Video Diffusion (SVD), AnimateDiff
- **Batch Processing**: Generate multiple images with real-time progress
- **WebSocket Updates**: Live progress tracking
- **Social Media**: Auto-schedule posts to Facebook, Twitter, Instagram, LinkedIn
- **AI Assistant**: Content generation with OpenAI/Anthropic integration
- **SQLite Database**: Persistent storage for history and posts

## Tech Stack

### Backend
- FastAPI (Python 3.12)
- PyTorch + Diffusers
- SQLAlchemy
- WebSocket

### Frontend
- Next.js 14
- TypeScript
- Tailwind CSS

## Setup

### Prerequisites
- Python 3.12+
- Node.js 18+
- NVIDIA GPU (12GB+ VRAM recommended)

### Backend

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Quick Start (Windows)

```bash
install.bat
start-backend.bat
start-frontend.bat
```

## Configuration

Copy `.env.example` to `.env` and configure:

```env
# Backend
HOST=0.0.0.0
PORT=8000

# Models
DEFAULT_MODEL=sd15

# Social Media OAuth (optional)
FACEBOOK_APP_ID=your_facebook_app_id
TWITTER_API_KEY=your_twitter_api_key

# AI Assistant (optional)
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

## API Endpoints

### Image Generation
- `POST /generate/single` - Generate single image
- `POST /generate/batch` - Generate batch of images
- `GET /models/list` - List available models

### Video Generation
- `POST /video/generate/single` - Generate video
- `GET /video/models/list` - List video models

### Social Media
- `POST /social/auth/{platform}` - OAuth login
- `GET /social/connections` - List connected platforms
- `POST /social/posts` - Create post
- `GET /social/posts` - List posts
- `POST /social/schedule` - Schedule post

### AI Assistant
- `POST /social/assistant` - Chat with AI

## Project Structure

```
Jenky/
├── backend/
│   ├── main.py           # FastAPI app
│   ├── core/             # Queue, WebSocket, schemas
│   ├── models/           # AI pipelines
│   ├── social/           # Social media integration
│   └── database/         # SQLAlchemy models
├── frontend/
│   ├── app/              # Next.js pages
│   ├── components/        # React components
│   └── lib/              # API clients
├── outputs/              # Generated files (gitignored)
└── models/               # AI model weights (gitignored)
```

## License

MIT
