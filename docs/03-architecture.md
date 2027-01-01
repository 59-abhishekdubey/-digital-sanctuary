# 03 — Architecture & Privacy Model

## 1. Modular Folder Layout

```text
mental_a/
├── docs/                       # Product, stack, architecture, roadmap docs
├── .agents/                    # Antigravity workspace rules, skills, subagents
│   ├── rules/
│   ├── skills/
│   └── agents/
├── tests/                      # node --test unit tests for domain & services
├── mock/                       # Preserved original sample chatData.json
├── src/
│   ├── components/
│   │   ├── charts/             # Accessible inline SVG charts (TrendChart, FactorBarChart)
│   │   ├── icons/              # Preserved original custom icons + barrel export
│   │   ├── layout/             # AppShell, Sidebar/BottomNav, CrisisButton, DisclaimerBanner
│   │   ├── ui/                 # Button, Card, Modal, Badge, EmptyState, Toast, Slider
│   │   ├── GreetingHeader.jsx  # Upgraded original greeting (editable name, theme-aware)
│   │   ├── MoodSelector.jsx    # Upgraded original quick mood strip (accessible, saves!)
│   │   ├── QuickAccessCard.jsx # Upgraded original card (semantic <button>, navigable)
│   │   └── ThemePreviewBanner.jsx # Upgraded into real live Sanctuary theme switcher
│   ├── context/
│   │   ├── SanctuaryContext.jsx # Central state, actions, persistence, vault lock state
│   │   └── ThemeContext.jsx     # Light / Dark / Calm Sanctuary palettes + reduced motion
│   ├── data/
│   │   ├── emotions.js         # 2-axis energy/pleasantness emotion wheel & mood mapping
│   │   ├── cbt.js              # Cognitive distortions + plain-language examples + prompts
│   │   ├── calmContent.js      # Breathing patterns, 5-4-3-2-1 grounding, wind-down checklist
│   │   ├── careDefaults.js     # Gentle default self-care actions (compassionate copy)
│   │   └── crisisResources.js  # Verified helplines (India Tele-MANAS/KIRAN + International)
│   ├── hooks/
│   │   ├── useHashRoute.js     # Zero-dep offline hash routing
│   │   ├── useSpeechToText.js  # Optional progressive-enhancement voice note input
│   │   └── useReducedMotion.js # Respects prefers-reduced-motion + user toggle
│   ├── screens/
│   │   ├── HomeDashboard.jsx   # Upgraded home hub uniting original cards + quick check-in
│   │   ├── CheckInScreen.jsx   # 2-axis Emotion Wheel + quick tags + voice/text note + history
│   │   ├── CbtStudioScreen.jsx # Guided Thought Record + Fear Ladder micro-step tracker
│   │   ├── JournalScreen.jsx   # Distraction-free journal + prompts + Session Prep Export
│   │   ├── InsightsScreen.jsx  # Bearable-inspired honest correlations & mood/energy trends
│   │   ├── CalmToolkitScreen.jsx # Breathing pacer, 5-4-3-2-1, Web Audio sound mixer, wind-down
│   │   ├── CareGardenScreen.jsx  # Compassionate habits, rest days, Sanctuary Garden SVG
│   │   ├── SafetyHubScreen.jsx # Personal safety plan + verified crisis resources
│   │   ├── SettingsVaultScreen.jsx # Profile, theme, passphrase vault, export/import/wipe
│   │   └── VaultLockScreen.jsx # Passphrase unlock screen when vault encryption is enabled
│   ├── services/
│   │   ├── storage.js          # Schema validation, migration, localStorage persistence
│   │   ├── cryptoVault.js      # Web Crypto API (PBKDF2 + AES-GCM) local encryption
│   │   ├── insightsEngine.js   # Pure statistical correlation & time-of-day pattern logic
│   │   ├── summaryBuilder.js   # Pure 7/30-day Therapy Session Prep Markdown builder
│   │   ├── soundEngine.js      # Web Audio API ambient sound synthesizer
│   │   ├── dataPortability.js  # JSON/CSV export, validated import/restore, full wipe
│   │   └── aiReflectionAdapter.js # Disabled-by-default adapter interface (zero API calls)
│   └── utils/
│       ├── date.js             # Local timezone-safe date keys, greeting, formatting
│       ├── validation.js       # Input sanitization & schema guards
│       └── ids.js              # Collision-safe client IDs (crypto.randomUUID fallback)
└── AGENTS.md                   # Antigravity project mission & engineering rules
```

## 2. Local-First State & Storage Schema (`v1`)

All data is stored under `digital_sanctuary_v1` (or encrypted envelope under `digital_sanctuary_vault_v1` when passphrase lock is active).

```json
{
  "schemaVersion": 1,
  "profile": {
    "displayName": "Abhishek",
    "theme": "dark",
    "palette": "sage",
    "reducedMotion": "system",
    "onboardingDismissed": false,
    "aiReflectionEnabled": false
  },
  "checkIns": [
    {
      "id": "uuid",
      "createdAt": "ISO-8601",
      "moodId": "calm",
      "label": "Calm",
      "emoji": "😌",
      "valence": 0.6,
      "energy": -0.3,
      "intensity": 55,
      "tags": ["sleep", "exercise"],
      "note": ""
    }
  ],
  "thoughtRecords": [
    {
      "id": "uuid",
      "createdAt": "ISO-8601",
      "situation": "",
      "automaticThought": "",
      "emotionLabel": "Anxious",
      "initialIntensity": 75,
      "distortions": ["catastrophizing"],
      "balancedReframe": "",
      "finalIntensity": 40
    }
  ],
  "fearLadders": [
    {
      "id": "uuid",
      "createdAt": "ISO-8601",
      "goal": "Reply to a stressful email",
      "steps": [
        { "id": "uuid", "label": "Open draft folder", "difficulty": 2, "completed": true, "note": "" }
      ]
    }
  ],
  "journalEntries": [
    {
      "id": "uuid",
      "createdAt": "ISO-8601",
      "updatedAt": "ISO-8601",
      "promptId": "gratitude",
      "title": "",
      "body": "",
      "tags": []
    }
  ],
  "care": {
    "actions": [
      { "id": "water", "title": "Drink a glass of water", "category": "body", "builtIn": true }
    ],
    "completions": {
      "2026-12-24": ["water"]
    },
    "restDays": ["2026-12-23"],
    "gardenLevel": 1
  },
  "calm": {
    "windDownChecklist": [
      { "id": "screens", "label": "Dim screens & silence non-urgent alerts", "checked": false }
    ],
    "lastWindDownDate": "2026-12-24",
    "sessionsCompleted": 0
  },
  "safetyPlan": {
    "warningSigns": [],
    "copingTools": [],
    "safeSpaces": [],
    "trustedContacts": [
      { "id": "uuid", "name": "", "relationship": "", "phone": "" }
    ],
    "reasonsToStay": []
  },
  "chatDraftNotes": []
}
```

> Original `mock/chatData.json` is preserved untouched in the repo for reference and history.

## 3. Privacy & Security Model

1. **Zero Network Egress:** No analytics, telemetry, ads, cookies, third-party fonts, or CDN audio files.
2. **Local-Only Processing:** Insights, correlations, CBT intensity deltas, and 7/30-day Session Prep summaries are computed purely in memory in the browser.
3. **Optional Client-Side Encryption Vault:** Users can enable a passphrase lock in Settings. When enabled:
   - Plaintext state in `localStorage` is replaced with `{ version: 1, cipher: 'AES-GCM', kdf: 'PBKDF2-SHA256', iterations: 150000, salt, iv, ciphertext }`.
   - The passphrase is never stored. Locking clears the in-memory plaintext state until unlocked again.
   - Users are clearly informed that forgetting the passphrase means encrypted data cannot be recovered (local-first zero-knowledge trade-off).
4. **Input Hygiene & XSS Prevention:** React auto-escapes all rendered text; zero `dangerouslySetInnerHTML`; imports are strictly schema-validated and clamped to safe lengths/types; CSV export neutralizes formula injection (`=`, `+`, `-`, `@`).
5. **Disabled-by-Default AI Hook:** `src/services/aiReflectionAdapter.js` exposes a clean provider interface (`summarize`, `reflectPrompt`) whose default implementation is `NoOpLocalAdapter` returning a clear disabled state. Zero API keys are ever requested or stored.

## 4. Accessibility & Calm Design System

- **Semantic HTML:** `<header>`, `<nav>`, `<main>`, `<section>`, `<button>`, `<label>`, proper heading hierarchy, focus-visible rings.
- **Themes:** Light Sanctuary (warm parchment/sage) and Dark Sanctuary (deep slate/teal/soft sage), toggled via Tailwind `class` mode and CSS custom properties, persisted locally.
- **Motion Safety:** All breathing animations, hover lifts, and view transitions honor `prefers-reduced-motion: reduce` and an explicit user override in Settings.
- **Touch & Viewport:** Mobile-first down to `375px` width with minimum `44×44px` interactive targets and zero horizontal overflow.
