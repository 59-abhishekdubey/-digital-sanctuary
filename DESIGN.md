# Digital Sanctuary — Design System (`DESIGN.md`)

> Written for Iteration 3 following `ui-ux-pro-max` (`--variance 8 --motion 8 --density 3`) and `anti-slop` craft gates. Every visual decision has an explicit reason (R-31).

## 1. Aesthetic Direction & Anti-Slop Read

- **Identity:** Cozy 3D tactile diorama & collectible card studio. Picture *Monument Valley* and *Alto's Odyssey* atmospheric lighting combined with physical matte-foil keepsake deck cards and a warm paper reflection journal.
- **Anti-Slop Audit Findings (Fixed in Iteration 3):**
  1. **Uniform bordered rectangle soup (`R-14`, `R-12`):** Previously every section and nested item wrapped inside identical `rounded-2xl border border-sanctuary-border bg-sanctuary-surface`. Replaced with varied surfaces: borderless tonal wells, elevated matte diorama plinths, tilted tactile keepsake cards, and crisp flat utility rows.
  2. **Emoji used as structural UI icons (`R-04`):** Replaced nav, landmark, tab, badge, button, and card-header emojis with consistent `lucide-react` stroke icons (`strokeWidth={1.75}`). Expressive mood face emojis remain *only* inside the mood emotion wheel tiles where human-expression glyphs are genuine mood art.
  3. **Flat static cards with zero depth (`R-12`):** Introduced true CSS 3D perspective tilt cards (`TiltCard`) with pointer-tracked specular glare, two-sided `rotateY(180deg)` `FlipCard`s for Thought Detective and Story Deck, and subtle holographic foil shimmer on unlocked collectible Discovery Cards.
  4. **Weak typographic contrast (`R-06`):** Paired warm editorial serif display headings (`Iowan Old Style`, `Palatino Linotype`, `Georgia`, `ui-serif`) with tight `-0.025em` tracking against clean humanist sans body text (`Avenir Next`, `Segoe UI`, `system-ui`). Zero external Google Fonts CDN (strict local-first privacy rule).
  5. **Dead screen switches & static SVG map (`R-19`):** Added `framer-motion` `AnimatePresence` screen choreography, shared `layoutId` spring-sliding dock/tab indicators, a parallax floating 3D diorama (`preserve-3d`) with elevated plinth landmarks, a multi-layered luminous 3D Breathing Orb, animated live waveform Sound Pads, and spinning Reset Roulette cards.
  6. **Em dashes (`—`) in UI copy (`R-02`):** Replaced em dashes in newly redesigned UI chrome with periods, commas, or colons for calmer, more natural human copy.

## 2. Design Dials

| Dial | Value | Reason |
| --- | --- | --- |
| **ENERGY** | `2` (Warm & Tactile) | Cozy indie-game warmth and depth without neon glare or loud chaos. |
| **RHYTHM** | `3` (Varied) | Diorama centerpiece, fanned card decks, asymmetric mood DNA showcase, open heatmap grid, luminous orb stage. |
| **MOTION** | `8` (Choreographed) | Spring-driven `framer-motion` tilts, flips, `layoutId` tabs, and screen transitions, fully halted under `prefers-reduced-motion: reduce`. |
| **DENSITY** | `3` (Spacious) | Generous breathing room suited to calm mental wellness reflection. |

## 3. Color System & Dose Caps

Active palette stays disciplined (2–3 core calm tones + 1 warm amber highlight) derived from `ui-ux-pro-max`'s *felt green + warm gold* wellness harmony, supporting both **Dark Sanctuary** and **Light Sanctuary** plus `Sage`, `Ocean`, and `Dusk` palettes (all verified ≥ 4.5:1 WCAG AA contrast).

- **Ground & Surface Layering (no flat gray boxes):**
  - `--bg`: Deep pine-slate (`#0d1517`) in dark; warm oat-parchment (`#f3f2ec`) in light.
  - `--surface`: Elevated felt-slate (`#142024`) in dark; warm cream paper (`#fcfbf7`) in light.
  - `--surface-elevated`: Recessed tonal well (`#1b2a2f`) in dark; stone linen (`#e7e9e1`) in light.
  - `--accent`: Calm sage (`#76ba9e` dark / `#2f624f` light), ocean, or dusk.
  - `--warm`: Golden lantern amber (`#e0b273` dark / `#805424` light) reserved for fireflies, Dewdrop rewards, and gentle highlights.
  - `--crisis` + `--crisis-text`: High-contrast emergency tone strictly reserved for crisis support and destructive confirmation (`#ec7a81` + `#0f171a` dark; `#af2830` + `#ffffff` light).
- **Dose Caps:**
  - **Backdrop blur / Glass (`R-10`):** Used strictly on the floating navigation dock and modal scrim.
  - **Glow (`R-13`):** Reserved strictly for the luminous Breathing Orb, Rest Day fireflies, and active sound-pad/unlocked foil focus states.

## 4. Typography (100% Offline Local Stacks)

- **Display (`font-display`):** `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, ui-serif, serif` — editorial calm, warm storybook personality, tight `-0.025em` tracking.
- **Body & Controls (`font-sans`):** `'Avenir Next', 'Segoe UI', system-ui, -apple-system, sans-serif` — crisp legibility at small mobile sizes with `tabular-nums` for counters and meters.

## 5. Depth, Radii & Motion Tokens

- **Distinct Radius Scale (`R-11`):**
  - Diorama stage / Hero showcase: `rounded-[28px]`
  - Collectible & flip cards: `rounded-[20px]`
  - Tactile buttons / tabs / inputs: `rounded-xl`
  - Status badges / dock pills: `rounded-full` (only where pill semantics fit)
- **Elevation Hierarchy (`R-12`):**
  - Grounded recessed wells (no outer shadow, subtle inner shadow)
  - Raised matte cards (soft directional shadow + crisp `1px` top inner specular highlight `inset 0 1px 0`)
  - Floating dock & active tilted card (deep ambient drop shadow)
- **Spring Physics:**
  - Tactile snap: `{ type: 'spring', stiffness: 360, damping: 28, mass: 0.9 }`
  - Gentle glide: `{ type: 'spring', stiffness: 220, damping: 26 }`
  - Strict `<MotionConfig reducedMotion="user">` + CSS `prefers-reduced-motion: reduce` fallback.

## 6. Iconography Choice (`R-04`)

- **`lucide-react` (`strokeWidth={1.75}`)** was explicitly requested by the project owner for clean, uniform, offline-bundled vector UI icons across navigation, landmarks, decks, tabs, badges, and buttons. Every decorative icon beside visible text carries `aria-hidden="true"`.

## 7. Dual-Mode Emotional Presence & Living Atmosphere (Iteration 4)
  - **Dawn** (05:00 to 08:59): misty peach and sage horizon light, slow fog drift.
  - **Daylight** (09:00 to 16:59): warm sunlit linen and sage wash, gentle sunlit motes.
  - **Dusk** (17:00 to 20:29): warm amber twilight fading calmly into slate.
  - **Night** (20:30 to 04:59): midnight indigo-pine calm tuned for 2 AM visitors, subtle breathing stars and fireflies.
  - Pointer/touch water ripples remain whisper-soft and freeze completely under `prefers-reduced-motion: reduce` or Gentle Mode.
- **Refuge Mode Visual Rules:**
  - Full-screen, zero chrome (no sidebar, no mobile dock, no Dewdrops, no foil shimmer, no badges, no charts).
  - Generous quiet margin, slow 4-6 exhale-forward Breathing Companion Orb, and calm typography so nothing competes for tired attention.
- **Gentle Mode Global Switch:**
  - Softens motion, hides Dewdrop/XP counts, removes holographic foil shimmer, and keeps Refuge links gently visible across every screen.


- **`lucide-react` (`strokeWidth={1.75}`)** was explicitly requested by the project owner for clean, uniform, offline-bundled vector UI icons across navigation, landmarks, decks, tabs, badges, and buttons. Every decorative icon beside visible text carries `aria-hidden="true"`.
