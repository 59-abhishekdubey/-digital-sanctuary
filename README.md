# Digital Sanctuary

A calm, living, privacy-first, **zero-typing** personal mental wellness web application built around **Dual-Mode Emotional Presence**:

- **Refuge Mode (`#/refuge`):** A quiet, full-screen space for heavy days and 2 AM moments. Zero sidebar, zero Dewdrops/XP, zero scoring, zero writes to `localStorage`. Includes a slow 4-6 exhale-forward Breathing Companion Orb, 1-tap offline ambient sound (*Silence*, *Soft rain*, *Night waves*, *Warm hum*), rotating grounded validation lines, 3 optional unlogged grounding nudges, and an always-reachable **"Talk to a real person"** crisis trigger.
- **Living 3D Sanctuary (Exploration Mode):** When you have steadier energy, explore the time-of-day aware 3D Sanctuary Diorama, tap-only **Mood Pond** Quest, **Thought Detective** 3D flip cards & Quest Packs, **Story Deck** keepsake Day Cards (+ 7/30-day Session Prep Summary Markdown/PDF export), **Insight Observatory** (28-day heatmap + playful Mood DNA Archetype), **Calm Campfire** Arcade (3D Breathing Sphere, 5-4-3-2-1 Scavenger Hunt, live waveform Sound Pads, Reset Roulette), **Care Pavilion & Album** (Dewdrops, rest-day fireflies, foiled Discovery Cards), and tap-only **Safe Harbor**.

> **Safety Disclaimer:** Digital Sanctuary is a self-help, reflection, and wellness tool: **not** medical diagnosis, therapy, or emergency care. Verified 24/7 crisis support is always 1 tap away, including **Tele-MANAS (`14416` / `1-800-891-4416`)**, **KIRAN (`1800-599-0019`)**, **iCall (`9152987821`)**, Emergency **`112`**, US/Canada **`988`**, UK **`116 123` / `111`**, and [findahelpline.com](https://findahelpline.com/).

## Key Highlights

- **Zero-Typing Primary Flows:** Tappable chips, weather tiles, 3D tilt/flip cards, sliders, and pre-built quest packs. No blank `<textarea>` elements stare back at you.
- **Living Time-of-Day Atmosphere:** Mirrors local time (**Dawn**, **Daylight**, **Dusk**, **Night**) with manual override in Settings, soft drifting stars/motes/fog, and whisper-soft water ripples (frozen under `prefers-reduced-motion` or **Gentle Mode**).
- **Gentle Mode:** Global persisted switch softening motion, hiding Dewdrop counters/toasts/foil shimmer, and honoring calm text everywhere.
- **Audible Offline Web Audio Synthesizer:** `src/services/soundEngine.js` generates normalized *Soft rain*, sweeping *Night waves*, warm harmonic *Warm hum* (`110/165/220 Hz`), and *Forest chime* with a master `DynamicsCompressorNode` limiter, `70%` default master volume, smooth linear ramps, and a **Test gentle chime** check button. Zero external MP3s.
- **Privacy & Security Hardening:** Zero analytics, zero ad scripts, zero third-party font CDNs, optional Web Crypto `PBKDF2-SHA256` + `AES-GCM` passphrase vault, formula-safe CSV & validated JSON export/import, confirmed full wipe, disabled-by-default AI adapter (`src/services/aiReflectionAdapter.js`), and strict CSP + security headers in `vercel.json`.

## Tech Stack

- React 19 + Vite 7 + Tailwind CSS 3 (`darkMode: 'class'`)
- `lucide-react` stroke icons + `framer-motion` spring physics (offline-bundled vendor chunks)
- Native browser APIs: `localStorage`, Web Crypto API, Web Audio API, optional `SpeechRecognition`
- Built-in Node.js test runner (`node --test`, **28/28** unit tests passing)

## Commands

```bash
npm install     # Install dependencies
npm run dev     # Start local Vite dev server
npm test        # Run all 28 unit tests (tests/*.test.js)
npm run lint    # Run ESLint (--max-warnings 0)
npm run build   # Build production bundle to dist/
npm run preview # Preview production build locally
```

## Deploying to Vercel

This repository includes a hardened [`vercel.json`](./vercel.json) with Vite build settings, SPA rewrites, and strict local-only security/privacy headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy`).

1. Push `main` to GitHub.
2. Import the repository in **Vercel** (auto-detects Vite + `dist/`).
3. No environment variables or API keys are required.
4. Or deploy directly from CLI after installing/logging in: `npx vercel --prod`.

## Documentation

- Product Requirements: [`docs/01-prd.md`](./docs/01-prd.md)
- Tech Stack: [`docs/02-tech-stack.md`](./docs/02-tech-stack.md)
- Architecture & Schema: [`docs/03-architecture.md`](./docs/03-architecture.md)
- Roadmap & Manual QA Checklist: [`docs/04-roadmap.md`](./docs/04-roadmap.md)
- Visual Craft & Anti-Slop Spec: [`DESIGN.md`](./DESIGN.md)
- Engineering & Safety Guardrails: [`AGENTS.md`](./AGENTS.md)
