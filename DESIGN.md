---
version: alpha
name: Jenky
description: "A developer-focused AI generation platform that merges Vercel's monochrome precision with Figma's playful pastel blocks. The interface is built on Geist typography with aggressive negative tracking, shadow-as-border technique, and a pure white canvas. Pastel color blocks (lime, lilac, mint, pink) mark generation states and workflow stages, creating a system that feels both technical and joyful — serious AI infrastructure made approachable."

colors:
  # Vercel Base (Monochrome Foundation)
  vercel-black: "#171717"
  vercel-white: "#ffffff"
  gray-900: "#171717"
  gray-600: "#4d4d4d"
  gray-500: "#666666"
  gray-400: "#808080"
  gray-100: "#ebebeb"
  gray-50: "#fafafa"
  
  # Figma Pastel Blocks (Generation States)
  block-lime: "#dceeb1"        # Queue/Waiting
  block-lilac: "#c5b0f4"       # Processing
  block-mint: "#c8e6cd"        # Success/Complete
  block-pink: "#efd4d4"        # Error/Failed
  block-cream: "#f4ecd6"       # Info/Help
  block-coral: "#f3c9b6"       # Warning
  
  # Interactive
  link-blue: "#0072f5"
  focus-blue: "hsla(212, 100%, 48%, 1)"
  accent-magenta: "#ff3d8b"
  
  # Semantic
  success-green: "#1ea64a"
  error-red: "#ff5b4f"
  
  # Shadows (Vercel technique)
  shadow-border: "rgba(0, 0, 0, 0.08)"
  shadow-elevation: "rgba(0, 0, 0, 0.04)"
  shadow-inner: "#fafafa"

typography:
  display-hero:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.00
    letterSpacing: -2.4px
    fontFeature: liga
  display-large:
    fontFamily: Geist
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.20
    letterSpacing: -2.0px
    fontFeature: liga
  heading-xl:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -1.28px
    fontFeature: liga
  heading-lg:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: -0.96px
    fontFeature: liga
  body-large:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.80
    letterSpacing: normal
    fontFeature: liga
  body:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: normal
    fontFeature: liga
  body-medium:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.50
    letterSpacing: normal
    fontFeature: liga
  body-semibold:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.50
    letterSpacing: -0.32px
    fontFeature: liga
  button:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: normal
    fontFeature: liga
  caption:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: normal
    fontFeature: liga
  mono-body:
    fontFamily: Geist Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: normal
    fontFeature: liga
  mono-caption:
    fontFamily: Geist Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: normal
    fontFeature: liga, tnum

rounded:
  subtle: 4px
  standard: 6px
  comfortable: 8px
  large: 12px
  pill: 9999px
  circle: 50%

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 48px
  hero: 80px

components:
  button-primary:
    backgroundColor: "{colors.vercel-black}"
    textColor: "{colors.vercel-white}"
    typography: "{typography.button}"
    rounded: "{rounded.standard}"
    padding: 8px 16px
    shadow: none
  button-secondary:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.button}"
    rounded: "{rounded.standard}"
    padding: 8px 16px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px"
  button-pill:
    backgroundColor: "{colors.block-lilac}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 12px
    shadow: none
  card-default:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.body}"
    rounded: "{rounded.comfortable}"
    padding: 24px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px, {colors.shadow-elevation} 0px 2px 2px, {colors.shadow-inner} 0px 0px 0px 1px"
  card-generation:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.body}"
    rounded: "{rounded.large}"
    padding: 16px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px, {colors.shadow-elevation} 0px 2px 2px"
  status-waiting:
    backgroundColor: "{colors.block-lime}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  status-processing:
    backgroundColor: "{colors.block-lilac}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  status-success:
    backgroundColor: "{colors.block-mint}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  status-error:
    backgroundColor: "{colors.block-pink}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  input-text:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.body}"
    rounded: "{rounded.standard}"
    padding: 10px 12px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px"
  input-textarea:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.body}"
    rounded: "{rounded.comfortable}"
    padding: 12px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px"
  nav-bar:
    backgroundColor: "{colors.vercel-white}"
    textColor: "{colors.vercel-black}"
    typography: "{typography.body-medium}"
    rounded: "{rounded.subtle}"
    height: 64px
    shadow: "{colors.shadow-border} 0px 1px 0px 0px"
  queue-item:
    backgroundColor: "{colors.gray-50}"
    textColor: "{colors.gray-600}"
    typography: "{typography.body}"
    rounded: "{rounded.standard}"
    padding: 12px 16px
    shadow: "{colors.shadow-border} 0px 0px 0px 1px"
  progress-bar:
    backgroundColor: "{colors.gray-100}"
    fillColor: "{colors.block-lilac}"
    rounded: "{rounded.pill}"
    height: 8px
---

## Overview

Jenky is a local AI generation platform that combines Vercel's developer-focused monochrome precision with Figma's playful pastel storytelling. The interface is built on a pure white canvas (`{colors.vercel-white}`) with near-black text (`{colors.vercel-black}`), using Geist typography with aggressive negative letter-spacing at display sizes (-2.4px at 48px). The signature design element is the **shadow-as-border** technique — `box-shadow: 0px 0px 0px 1px rgba(0,0,0,0.08)` — which creates borders without traditional CSS border properties, enabling smoother transitions and multi-layer depth stacks.

What makes Jenky unique is how it uses **Figma's pastel color blocks** as functional generation state indicators rather than decorative accents. Each generation state has its own color:
- **Lime** (`{colors.block-lime}`) — Queue/Waiting
- **Lilac** (`{colors.block-lilac}`) — Processing
- **Mint** (`{colors.block-mint}`) — Success/Complete
- **Pink** (`{colors.block-pink}`) — Error/Failed

These colors appear as pill badges, progress indicators, and full-width status sections, creating a visual language where color = state. The monochrome chrome (navigation, cards, buttons) stays neutral, letting the pastel blocks communicate system status at a glance.

**Key Characteristics:**
- Geist Sans with extreme negative tracking (-2.4px at 48px) — text feels minified, engineered
- Shadow-as-border throughout — no traditional CSS borders on cards/inputs
- Multi-layer shadow stacks for depth (border + elevation + inner glow)
- Pastel blocks as functional state indicators, not decoration
- Pill buttons (`{rounded.pill}`) for all CTAs and status badges
- WebSocket-driven real-time updates reflected in color state changes
- Developer-first: monospace labels, technical precision, no marketing fluff

## Colors

> Source: Vercel monochrome base + Figma pastel blocks for state management

### Base (Vercel Monochrome)
- **Vercel Black** (`{colors.vercel-black}`): Primary text, headings, dark buttons, navigation text. Not pure black — slight warmth prevents harshness.
- **Vercel White** (`{colors.vercel-white}`): Page background, card surfaces, button text on dark.
- **Gray 900** (`{colors.gray-900}`): Alias for Vercel Black, used in Tailwind classes.
- **Gray 600** (`{colors.gray-600}`): Secondary text, descriptions, muted labels.
- **Gray 500** (`{colors.gray-500}`): Tertiary text, disabled states.
- **Gray 400** (`{colors.gray-400}`): Placeholder text, inactive elements.
- **Gray 100** (`{colors.gray-100}`): Dividers, subtle borders, progress bar backgrounds.
- **Gray 50** (`{colors.gray-50}`): Subtle surface tint, queue item backgrounds.

### Pastel Blocks (Figma — Generation States)
- **Block Lime** (`{colors.block-lime}`): Queue/Waiting state. Jobs in queue, pending generation.
- **Block Lilac** (`{colors.block-lilac}`): Processing state. Active generation, GPU working.
- **Block Mint** (`{colors.block-mint}`): Success/Complete state. Generation finished successfully.
- **Block Pink** (`{colors.block-pink}`): Error/Failed state. Generation failed, OOM, timeout.
- **Block Cream** (`{colors.block-cream}`): Info/Help sections. Documentation, tooltips.
- **Block Coral** (`{colors.block-coral}`): Warning state. High VRAM usage, queue full.

### Interactive
- **Link Blue** (`{colors.link-blue}`): Hyperlinks, clickable text.
- **Focus Blue** (`{colors.focus-blue}`): Focus ring on all interactive elements (accessibility).
- **Accent Magenta** (`{colors.accent-magenta}`): Rare promotional accent, use sparingly.

### Semantic
- **Success Green** (`{colors.success-green}`): Checkmarks, success icons.
- **Error Red** (`{colors.error-red}`): Error icons, destructive actions.

### Shadows (Vercel Technique)
- **Shadow Border** (`{colors.shadow-border}`): The signature — `rgba(0,0,0,0.08) 0px 0px 0px 1px` replaces CSS borders.
- **Shadow Elevation** (`{colors.shadow-elevation}`): Subtle lift — `rgba(0,0,0,0.04) 0px 2px 2px`.
- **Shadow Inner** (`{colors.shadow-inner}`): Inner glow — `#fafafa 0px 0px 0px 1px` creates card depth.

## Typography

### Font Family
- **Primary**: `Geist`, fallback: `Arial, system-ui, sans-serif`
- **Monospace**: `Geist Mono`, fallback: `ui-monospace, SFMono-Regular, Menlo, Courier New`
- **OpenType Features**: `"liga"` enabled globally on all text

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|-------|------|--------|-------------|----------------|-----|
| `{typography.display-hero}` | 48px | 600 | 1.00 | -2.4px | Hero headlines, main page title |
| `{typography.display-large}` | 40px | 600 | 1.20 | -2.0px | Section openers |
| `{typography.heading-xl}` | 32px | 600 | 1.25 | -1.28px | Card headings, feature titles |
| `{typography.heading-lg}` | 24px | 600 | 1.33 | -0.96px | Sub-headings, modal titles |
| `{typography.body-large}` | 20px | 400 | 1.80 | normal | Lead paragraphs, introductions |
| `{typography.body}` | 16px | 400 | 1.50 | normal | Default body text |
| `{typography.body-medium}` | 16px | 500 | 1.50 | normal | Navigation links, emphasized text |
| `{typography.body-semibold}` | 16px | 600 | 1.50 | -0.32px | Strong labels, active states |
| `{typography.button}` | 14px | 500 | 1.43 | normal | All buttons, CTAs |
| `{typography.caption}` | 12px | 400 | 1.33 | normal | Metadata, timestamps, small labels |
| `{typography.mono-body}` | 14px | 400 | 1.50 | normal | Code blocks, prompts, seeds |
| `{typography.mono-caption}` | 12px | 500 | 1.33 | normal | Technical labels, job IDs, uppercase |

### Principles
- **Compression as identity**: Display sizes use -2.4px to -2.0px letter-spacing — text feels minified, engineered.
- **Ligatures everywhere**: OpenType `"liga"` enabled on all Geist text for tighter glyph combinations.
- **Three weights only**: 400 (body), 500 (UI/interactive), 600 (headings). No bold (700).
- **Mono for technical**: Geist Mono for prompts, seeds, job IDs, model names — connects UI to the AI backend.

## Layout

### Spacing System
- Base unit: 4px
- Tokens: `{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.lg}` 16px · `{spacing.xl}` 24px · `{spacing.xxl}` 32px · `{spacing.section}` 48px · `{spacing.hero}` 80px

### Grid & Container
- Max content width: 1200px
- Hero: centered single-column, 80px top padding
- Generation form: centered, max 600px width
- Gallery: 3-column grid on desktop, 2-column tablet, 1-column mobile
- Queue sidebar: 320px fixed width on desktop, full-width drawer on mobile

### Whitespace Philosophy
White space communicates that Jenky is confident and uncluttered. Between major sections, use `{spacing.section}` (48px) minimum. Inside cards, use `{spacing.lg}` (16px) to `{spacing.xl}` (24px) padding. The pastel blocks need breathing room — don't stack them without white canvas separation.

## Elevation & Depth

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat (Level 0) | No shadow | Page background, text blocks |
| Ring (Level 1) | `{colors.shadow-border} 0px 0px 0px 1px` | Inputs, queue items, simple containers |
| Card (Level 2) | Ring + `{colors.shadow-elevation} 0px 2px 2px` | Generation cards, result tiles |
| Featured (Level 3) | Ring + Elevation + `{colors.shadow-inner} 0px 0px 0px 1px` | Hero cards, active generation |
| Focus (Accessibility) | `2px solid {colors.focus-blue}` outline | Keyboard focus on all interactive |

**Shadow Philosophy**: Vercel's multi-layer shadow stacks where each layer has a purpose: one creates the "border" (0px spread, 1px), another adds ambient softness (2px blur), and an inner ring (`#fafafa`) creates subtle inner glow. Cards feel built, not floating.

## Components

### Buttons

**Primary** (`{components.button-primary}`)
- Background `{colors.vercel-black}`, text `{colors.vercel-white}`
- Padding 8px 16px, rounded `{rounded.standard}` (6px)
- Use: Main CTAs ("Generate", "Submit", "Start")

**Secondary** (`{components.button-secondary}`)
- Background `{colors.vercel-white}`, text `{colors.vercel-black}`
- Shadow-border: `{colors.shadow-border} 0px 0px 0px 1px`
- Padding 8px 16px, rounded `{rounded.standard}` (6px)
- Use: Secondary actions ("Cancel", "Clear", "Settings")

**Pill Badge** (`{components.button-pill}`)
- Background `{colors.block-lilac}`, text `{colors.vercel-black}`
- Padding 4px 12px, rounded `{rounded.pill}` (9999px)
- Font `{typography.caption}`
- Use: Status indicators, tags, model names

### Cards

**Default Card** (`{components.card-default}`)
- Background `{colors.vercel-white}`
- Shadow stack: border + elevation + inner glow
- Padding 24px, rounded `{rounded.comfortable}` (8px)
- Use: Settings panels, info sections

**Generation Card** (`{components.card-generation}`)
- Background `{colors.vercel-white}`
- Shadow: border + elevation (no inner glow for lighter feel)
- Padding 16px, rounded `{rounded.large}` (12px)
- Use: Generated image containers, result tiles

### Status Badges

**Waiting** (`{components.status-waiting}`)
- Background `{colors.block-lime}`, pill shape
- Use: Jobs in queue, pending state

**Processing** (`{components.status-processing}`)
- Background `{colors.block-lilac}`, pill shape
- Use: Active generation, GPU working

**Success** (`{components.status-success}`)
- Background `{colors.block-mint}`, pill shape
- Use: Completed successfully

**Error** (`{components.status-error}`)
- Background `{colors.block-pink}`, pill shape
- Use: Failed generation, errors

### Inputs

**Text Input** (`{components.input-text}`)
- Background `{colors.vercel-white}`, shadow-border
- Padding 10px 12px, rounded `{rounded.standard}` (6px)
- Focus: `2px solid {colors.focus-blue}` outline

**Textarea** (`{components.input-textarea}`)
- Background `{colors.vercel-white}`, shadow-border
- Padding 12px, rounded `{rounded.comfortable}` (8px)
- Min-height: 120px for prompts
- Focus: `2px solid {colors.focus-blue}` outline

### Navigation

**Nav Bar** (`{components.nav-bar}`)
- Background `{colors.vercel-white}`, height 64px
- Bottom shadow-border: `{colors.shadow-border} 0px 1px 0px 0px`
- Logo left, nav links center, user menu right
- Sticky on scroll

### Queue

**Queue Item** (`{components.queue-item}`)
- Background `{colors.gray-50}`, shadow-border
- Padding 12px 16px, rounded `{rounded.standard}` (6px)
- Shows: prompt preview, status badge, progress bar

**Progress Bar** (`{components.progress-bar}`)
- Background `{colors.gray-100}`, fill `{colors.block-lilac}`
- Height 8px, rounded `{rounded.pill}` (9999px)
- Animates smoothly during generation

## Do's and Don'ts

### Do
- Use shadow-as-border (`0px 0px 0px 1px rgba(0,0,0,0.08)`) instead of CSS borders
- Use pastel blocks functionally — lime=waiting, lilac=processing, mint=success, pink=error
- Enable `"liga"` on all Geist text
- Use three weights only: 400 (body), 500 (UI), 600 (headings)
- Apply negative letter-spacing at display sizes: -2.4px at 48px, -2.0px at 40px
- Use Geist Mono for technical labels: prompts, seeds, job IDs, model names
- Keep color palette achromatic except for pastel state blocks
- Use multi-layer shadow stacks for cards (border + elevation + inner glow)

### Don't
- Don't use traditional CSS `border` on cards/inputs — use shadow-border
- Don't use pastel blocks decoratively — they're state indicators
- Don't use weight 700 (bold) — 600 is maximum
- Don't use positive letter-spacing on Geist Sans
- Don't introduce warm colors (orange, yellow, green) into UI chrome
- Don't use pill radius (9999px) on primary action buttons — pills are for badges
- Don't skip the inner `#fafafa` ring in featured card shadows
- Don't stack pastel blocks without white canvas separation

## Responsive Behavior

### Breakpoints
| Name | Width | Key Changes |
|------|-------|-------------|
| Mobile | <640px | Single column, full-width cards, drawer queue |
| Tablet | 640-1024px | 2-column gallery, sidebar queue |
| Desktop | >1024px | 3-column gallery, fixed sidebar queue |

### Touch Targets
- Buttons: minimum 44px tap height
- Inputs: minimum 48px height on mobile
- Queue items: minimum 56px height for easy tapping

### Collapsing Strategy
- Hero: 48px → 32px font size on mobile
- Gallery: 3-column → 2-column → 1-column
- Queue: fixed sidebar → bottom drawer
- Navigation: horizontal links → hamburger menu
- Section spacing: 48px → 24px on mobile

## Agent Prompt Guide

### Quick Color Reference
- Primary CTA: Vercel Black (`#171717`)
- Background: Vercel White (`#ffffff`)
- Waiting state: Block Lime (`#dceeb1`)
- Processing state: Block Lilac (`#c5b0f4`)
- Success state: Block Mint (`#c8e6cd`)
- Error state: Block Pink (`#efd4d4`)
- Shadow border: `rgba(0, 0, 0, 0.08) 0px 0px 0px 1px`

### Example Component Prompts

**Hero Section:**
"Create a hero section on white background. Headline 'Jenky' at 48px Geist weight 600, line-height 1.00, letter-spacing -2.4px, color #171717. Subtitle 'Local AI Generation Platform' at 20px Geist weight 400, line-height 1.80, color #4d4d4d. Dark CTA button 'Start Generating' (#171717 bg, white text, 6px radius, 8px 16px padding)."

**Generation Card:**
"Design a generation result card: white background, no CSS border. Use shadow stack: rgba(0,0,0,0.08) 0px 0px 0px 1px, rgba(0,0,0,0.04) 0px 2px 2px. Radius 12px. Image at top with 12px top radius. Below: prompt text at 14px Geist Mono, seed number at 12px Geist Mono gray-600."

**Status Badge:**
"Create a status pill badge: #c5b0f4 background (lilac), #171717 text, 9999px radius, 4px 10px padding, 12px Geist weight 400. Text: 'Processing 2/5'."

**Queue Item:**
"Build a queue item: #fafafa background, shadow-border rgba(0,0,0,0.08) 0px 0px 0px 1px, 6px radius, 12px 16px padding. Left: lime pill badge 'Waiting'. Center: prompt preview at 16px Geist, truncate at 60 chars. Right: '3/5' at 12px Geist Mono gray-600."

**Progress Bar:**
"Create a progress bar: #ebebeb background, #c5b0f4 fill (lilac), 8px height, 9999px radius (pill). Animate fill from 0% to 100% smoothly. Show percentage text above at 12px Geist Mono."

### Iteration Guide
1. Always use shadow-as-border — `0px 0px 0px 1px rgba(0,0,0,0.08)` is the foundation
2. Letter-spacing scales with size: -2.4px at 48px, -2.0px at 40px, -1.28px at 32px, normal at 14px
3. Pastel blocks are functional, not decorative — lime=waiting, lilac=processing, mint=success, pink=error
4. Three weights only: 400 (read), 500 (interact), 600 (announce)
5. Geist Mono for all technical labels: prompts, seeds, job IDs, model names
6. Multi-layer shadows for depth: border + elevation + inner glow on featured cards
