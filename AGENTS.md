# Digital Sanctuary — AGENTS.md

## Mission
Build and maintain **Digital Sanctuary**, a calm, offline-ready, privacy-first personal mental wellness web application uniting emotion check-ins, structured CBT reframing, distraction-free journaling + session prep summaries, honest pattern insights, nervous-system calm tools, compassionate care habits, safety planning, crisis support, and client-side data ownership.

## Tech Stack
- **UI:** React 19 + Vite 7 + Tailwind CSS 3 (`darkMode: 'class'`) + `@heroicons/react`
- **State & Routing:** React Context (`SanctuaryContext`, `ThemeContext`) + zero-dependency hash router (`useHashRoute`)
- **Offline APIs:** `localStorage`, Web Crypto API (`PBKDF2` + `AES-GCM`), Web Audio API, optional `SpeechRecognition`
- **Charts:** Custom accessible inline SVG charts (no heavy third-party chart bundles)
- **Tests:** Built-in Node.js test runner (`node --test`)

## Commands
- `npm run dev` — Start local Vite dev server
- `npm run build` — Production build to `dist/`
- `npm run lint` — ESLint check (`--max-warnings 0`)
- `npm test` — Run unit tests under `tests/` with `node --test`
- `npm run preview` — Serve built `dist/` locally for verification

## Non-Negotiable Rules
1. **Local-First & Zero Tracking:** Never add analytics, ad scripts, tracking pixels, external font CDNs, external MP3 dependencies, or outbound API calls.
2. **Non-Clinical Safety:** Always present Digital Sanctuary as a self-help & reflection tool — never diagnosis, therapy, or emergency replacement. Keep the **"Need help right now?"** crisis button 1 tap away everywhere, including **Tele-MANAS (`14416` / `1-800-891-4416`)** and **KIRAN (`1800-599-0019`)** plus international links.
3. **Zero Dark Patterns:** No punishing streak resets, guilt language, nagging alerts, fake urgency, or paywalls. Missed days are framed as rest days (*"pause & resume"*).
4. **Disabled-by-Default AI Hook:** Any AI reflection code must stay behind `src/services/aiReflectionAdapter.js` and remain off by default with zero API keys required.
5. **Modular & Accessible Code:** Keep files small and focused. Use semantic HTML (`<button>`, `<label>`, `<main>`, `<nav>`), keyboard navigation, focus-visible rings, WCAG AA contrast in both light and dark modes, `prefers-reduced-motion` support, and responsive layouts down to `375px`.
6. **Input & Export Safety:** Never use `dangerouslySetInnerHTML`. Validate imported JSON strictly. Neutralize formula injection in CSV exports.

## Antigravity Workflow
Follow `.agents/rules/` and invoke relevant `.agents/skills/<name>/SKILL.md` protocols per slice:
- `repo-auditor` — Audit existing code, dead files, missing states, and a11y gaps.
- `feature-builder` — Implement one vertical slice end-to-end (UI + state + persistence + states).
- `mental-health-safety-check` — Verify compassionate, non-diagnostic copy and crisis routing.
- `qa-verifier` — Run lint/test/build plus live desktop (`1280×800`) and mobile (`375×812`) browser checks.

Only mark items `[x]` in `docs/04-roadmap.md` after objective checks pass.
