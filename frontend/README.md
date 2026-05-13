# Jenky Frontend

Next.js frontend for Jenky - Local AI Image Generation Platform.

## Setup

1. **Install dependencies:**
```bash
npm install
# or
pnpm install
# or
yarn install
```

2. **Download Geist fonts:**

Download Geist Sans and Geist Mono from:
- https://vercel.com/font

Place the following files in `public/fonts/`:
- `GeistVF.woff2` (Geist Sans Variable)
- `GeistMonoVF.woff2` (Geist Mono Variable)

3. **Run dev server:**
```bash
npm run dev
```

Frontend will start at `http://localhost:3000`

## Project Structure

```
frontend/
├── app/
│   ├── page.tsx           # Home page
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles + Tailwind
├── components/
│   ├── GenerationForm.tsx # Prompt input + settings
│   ├── ModelSelector.tsx  # Model dropdown (SD15/SDXL/FLUX)
│   ├── QueueStatus.tsx    # Real-time queue display
│   ├── ResultGallery.tsx  # Generated images grid
│   ├── ImageCard.tsx      # Individual result card
│   ├── StatusBadge.tsx    # Pastel state pills
│   └── ProgressBar.tsx    # Animated progress
├── lib/
│   ├── types.ts           # TypeScript interfaces
│   ├── api.ts             # Backend API client (Phase 5)
│   └── websocket.ts       # WebSocket client (Phase 5)
├── public/
│   └── fonts/             # Geist Sans + Geist Mono
├── tailwind.config.ts     # Design system tokens
└── package.json
```

## Design System

### Colors

**Vercel Base (Monochrome):**
- `vercel-black` (#171717) - Primary text, dark buttons
- `vercel-white` (#ffffff) - Background, light buttons
- `gray-*` - Text hierarchy (900, 600, 500, 400, 100, 50)

**Figma Pastel Blocks (States):**
- `block-lime` (#dceeb1) - Queue/Waiting
- `block-lilac` (#c5b0f4) - Processing
- `block-mint` (#c8e6cd) - Success/Complete
- `block-pink` (#efd4d4) - Error/Failed

### Typography

- `display-hero` - 48px, -2.4px tracking, weight 600
- `display-large` - 40px, -2.0px tracking, weight 600
- `heading-xl` - 32px, -1.28px tracking, weight 600
- `heading-lg` - 24px, -0.96px tracking, weight 600
- `body-large` - 20px, normal tracking, weight 400
- `body` - 16px, normal tracking, weight 400
- `button` - 14px, normal tracking, weight 500
- `mono-body` - 14px, Geist Mono
- `mono-caption` - 12px, Geist Mono

### Spacing

- `xs` - 4px
- `sm` - 8px
- `md` - 12px
- `lg` - 16px
- `xl` - 24px
- `xxl` - 32px
- `section` - 48px
- `hero` - 80px

### Border Radius

- `subtle` - 4px
- `standard` - 6px
- `comfortable` - 8px
- `large` - 12px
- `pill` - 9999px

### Shadows (Shadow-as-Border)

- `shadow-border` - 0px 0px 0px 1px rgba(0,0,0,0.08)
- `shadow-elevation` - 0px 2px 2px rgba(0,0,0,0.04)
- `shadow-card` - Multi-layer stack (border + elevation + inner glow)

## Components

### GenerationForm
Prompt input, model selector, batch count, advanced settings.

**Props:**
- `onSubmit: (request: GenerationRequest) => void`
- `isGenerating: boolean`

### ModelSelector
Dropdown to select SD15, SDXL, or FLUX.

**Props:**
- `value: ModelType`
- `onChange: (model: ModelType) => void`

### QueueStatus
Real-time queue depth and current job progress.

**Props:**
- `queueDepth: number`
- `currentJob: { index, total, status } | null`

### ResultGallery
Grid of generated images with download buttons.

**Props:**
- `images: GeneratedImage[]`

### ImageCard
Individual image card with metadata and download.

**Props:**
- `image: GeneratedImage`

### StatusBadge
Pastel pill badge for states (waiting, processing, success, error).

**Props:**
- `status: "waiting" | "processing" | "success" | "error"`
- `text: string`

### ProgressBar
Animated progress bar with percentage.

**Props:**
- `current: number`
- `total: number`

## Phase 4 Status

### ✅ Step 1: Next.js Setup (Complete)
- [x] Next.js 14 with App Router
- [x] TypeScript configuration
- [x] PostCSS configuration
- [x] Project structure

### ✅ Step 2: Tailwind Config (Complete)
- [x] Design system tokens (colors, typography, spacing)
- [x] Shadow-as-border utilities
- [x] Geist font configuration
- [x] Global styles

### ✅ Step 3: UI Components (Complete)
- [x] GenerationForm with advanced settings
- [x] ModelSelector with model info
- [x] QueueStatus with progress bar
- [x] ResultGallery with responsive grid
- [x] ImageCard with download
- [x] StatusBadge with pastel colors
- [x] ProgressBar with animation
- [x] TypeScript interfaces

### 📋 Step 4: Integration (Phase 5 - Next)
- [ ] API client (lib/api.ts)
- [ ] WebSocket client (lib/websocket.ts)
- [ ] Connect components to backend
- [ ] Real-time updates
- [ ] Error handling

## Development

```bash
# Start dev server
npm run dev

# Build for production (DO NOT run during development)
npm run build

# Start production server
npm start

# Lint
npm run lint
```

## Testing Checklist

- [ ] Page loads at http://localhost:3000
- [ ] Geist fonts load correctly
- [ ] Shadow-as-border on cards (no CSS borders)
- [ ] Status badges show correct pastel colors
- [ ] Form inputs work (typing, sliders)
- [ ] Model selector changes defaults
- [ ] Advanced settings toggle works
- [ ] Responsive layout (mobile, tablet, desktop)
- [ ] No console errors

## Notes

- **DO NOT** run `npm run build` during development (breaks HMR)
- Always use `npm run dev` for development
- Geist fonts must be downloaded manually (not in git)
- Backend must be running at http://localhost:8000
- WebSocket integration in Phase 5

---

**Phase 4 Complete! Ready for Phase 5 (Integration).**
