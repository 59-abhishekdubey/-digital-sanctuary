# 04 — Roadmap & Vertical-Slice Backlog

Each slice is delivered inside the autonomous **Inspect → Plan → Implement → Verify → Fix → Report** loop.

## Iterations 1–4 — Completed
- [x] **Iteration 1:** Repo audit, docs, Antigravity rules/skills/agents, routing, Contexts, CBT/Journal/Insights/Calm/Care/Safety/Vault, `14/14` tests
- [x] **Iteration 2:** Zero-typing gamified Sanctuary (Dewdrops, 4 levels, 9 Discovery Cards, Mood Quest, Thought Detective, Story Deck Day Cards, 28-day heatmap, Mood DNA, Calm Arcade, tap-only Safe Harbor), `19/19` tests
- [x] **Iteration 3:** `DESIGN.md`, `ui-ux-pro-max` + `anti-slop` craft redesign, `lucide-react`, `framer-motion`, `TiltCard`, `FlipCard`, floating dock, 3D parallax diorama, zero em dashes in UI
- [x] **Iteration 4:** Living time-of-day atmosphere (`dawn`/`day`/`dusk`/`night`), `AmbientSkyCanvas`, full-screen zero-tracking **Refuge Mode** (`#/refuge`), global **Gentle Mode**, Two Doors arrival, heavy-emotion validation pauses, `24/24` tests
- [x] **Audio Fix:** Rebalanced Web Audio gain/filters (`master = 0.7`, compressor limiter, normalized noise, `110/165/220 Hz` harmonic drone, linear ramps, `stopAll(exceptId)` race fix), Master Volume slider + *Test gentle chime*, `28/28` tests
- [x] **Pre-Deploy Hardening:** Custom local SVG favicon (`public/favicon.svg`), local-only OG tags in `index.html`, strict CSP + security/privacy headers + SPA rewrites in `vercel.json`, `.env*` added to `.gitignore`, `npm audit --omit=dev` = `0 vulnerabilities`

## Pending Manual / External Checks
- [ ] **GitHub Push & Vercel Production Deploy:** Confirm target `origin` URL (`https://github.com/59-abhishekdubey/-digital-sanctuary.git` is already configured), push `main`, and deploy on Vercel (verify `curl -I <live-url>` returns `200` + CSP/security headers).
- [ ] **5-Minute Live Phone & Browser Smoke Test (`1280×800` & `375×812`):**
  1. **Audio speaker check:** Open **Calm Campfire → Sound Pads** and click **Test gentle chime**, then toggle *Soft rain*, *Night waves*, and *Warm hum*; test Master Volume slider and **Refuge Mode** sound toggle.
  2. **2 AM Refuge comfort feel:** Switch **Living sky** to *Night* in Settings, open `#/refuge`, verify zero chrome/Dewdrops, soft breathing orb, validation line fade, grounding nudges, and clear *Talk to a real person* CTA contrast.
  3. **Two Doors & Gentle Mode:** Test Home arrival doors, dismissible honesty note, Mood Quest heavy-emotion pause, Thought Detective quiet escape card, and **Gentle Mode** hiding Dewdrops/foil/springs.
  4. **Vault & Portability:** Enable passphrase lock → reload → unlock → export JSON/CSV → full wipe (`ERASE`) → confirm clean reset.
  5. **Mobile & Mic Dictation:** Verify zero horizontal overflow at `375px`, smooth keyboard Tab focus rings, and optional voice-note mic prompt (if using a device with microphone).
