# 02 — Technology Stack

## Existing Stack (Preserved)

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| UI Library | React | `^19.1.1` | Component rendering, hooks, context state |
| Bundler / Dev Server | Vite | `^7.1.2` | Fast HMR dev server & optimized production build |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.18` | Utility-first styling, design tokens, `class`-based dark mode |
| Icons | `@heroicons/react` (plus existing custom icons) | `^2.2.0` | Accessible, crisp SVG icons with zero external asset requests |
| Linting | ESLint (flat config) + `react-hooks` + `react-refresh` | `^9.33.0` | Static code quality and React correctness |
| Formatting | Prettier | `^3.6.2` | Consistent formatting |
| Runtime | Node.js | `v22.19.0` | Build tooling & built-in `node --test` unit test runner |

## Minimal Zero-Dependency Additions (Built-in Browser / Node APIs)

To stay ultra-fast, offline-capable, privacy-first, and free of supply-chain bloat, we intentionally avoid adding heavy third-party packages:

- **Routing:** Lightweight hash-based router (`src/hooks/useHashRoute.js`) using `window.location.hash` — supports deep links, browser back/forward, and static offline hosting with zero 404 refresh failures.
- **Data Visualization:** Custom accessible responsive SVG charts (`src/components/charts/`) with `<title>`, `<desc>`, and screen-reader-friendly summary tables — crisp in light/dark mode and zero chart library bloat.
- **Ambient Sound Synthesis:** Native **Web Audio API** (`src/services/soundEngine.js`) generating soft rain, ocean waves, warm drone, and singing-bowl chimes directly in the browser — zero external MP3 dependencies.
- **Client-Side Encryption Vault:** Native **Web Crypto API** (`src/services/cryptoVault.js`) using `PBKDF2` (SHA-256, 150,000 iterations) + `AES-GCM` (256-bit) with random per-encryption salt & IV — zero external crypto packages.
- **Voice-to-Text (Optional):** Progressive enhancement via native `SpeechRecognition` / `webkitSpeechRecognition` with graceful fallback when unavailable or offline.
- **Typography:** System-first calm font stack (`ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` + warm serif option for journaling) — eliminates the previous blocking Google Fonts `@import` that leaked IP metadata and broke offline rendering.
- **Testing:** Built-in Node.js test runner (`node --test`) for fast unit testing of pure domain logic, storage migration, validation, correlation math, CBT metrics, session prep export, and crypto vault round-trips.

## Existing Issues Identified During Audit

1. `package.json` lint script used `--ext js,jsx` (deprecated/rejected in ESLint 9 flat config). Update to `eslint . --max-warnings 0`.
2. `tailwind.config.js` did not specify `darkMode: 'class'`, causing OS-level light/dark mismatches against hardcoded `bg-gray-900`.
3. `src/index.css` placed `@import url('https://fonts.googleapis.com/...')` *after* `@tailwind` rules (invalid CSS order + external network request).
4. `index.html` retained `"Vite + React"` title and `README.md` retained the default template.
5. `.vs/` Visual Studio folder was untracked and missing from `.gitignore`.
6. Existing `src/components/QuickAccessCard.jsx` used a non-semantic `<div>` with no click/keyboard handlers; `MoodSelector.jsx` had emoji buttons without labels, state, or persistence.
7. `src/App.css` contained unused Vite boilerplate styles.
