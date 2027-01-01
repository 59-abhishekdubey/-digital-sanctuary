---
trigger: always_on
---

# Privacy & Mental Health Safety Rules

- **Local-First by Default:** Store all user entries strictly in browser storage (`localStorage` / optional Web Crypto encrypted vault). Never transmit user notes, moods, safety plans, or journal entries over the network.
- **Zero Trackers or External Media:** Do not add analytics SDKs, ad networks, cookies, third-party font CDNs, or external audio/image URLs that leak user metadata or break offline use.
- **Explicit Non-Clinical Disclaimer:** Never claim to diagnose, treat, cure, or replace a licensed therapist, physician, or emergency service. Avoid diagnostic scoring labels ("you have severe depression"). Frame reflections as personal observations.
- **Dual-Mode Presence Before Play:** Always preserve **Refuge Mode** (`#/refuge`) with zero tracking, zero Dewdrops/XP/badges, zero scoring, and zero demands. Heavy-mood selections must pause and validate first before offering tools, tags, or reframing.
- **Zero Toxic Positivity & Zero Guilt:** Never pressure users to "feel better now", "crush goals", or "fix" their feelings. Never shame missed days, reset streaks punitively, or create artificial urgency. Frame pauses as rest days (*"pause & resume"*).
- **Crisis Routing Always Accessible:** Keep a subtle, persistent **"Need help right now?"** / **"Talk to a real person"** action available across all screens (including Refuge Mode) opening verified, clickable crisis support (India **Tele-MANAS `14416` / `1-800-891-4416`**, **KIRAN `1800-599-0019`**, **iCall `9152987821`**, Emergency `112`, US/CA `988`, UK `116 123` / `111`, and `findahelpline.com`).
- **Honest Pattern Insights:** Only surface correlations when enough logged data exists, and always include plain-language framing (*"pattern noticed, not causation"*).
- **AI Adapter Isolation:** Any AI reflection interface must default to disabled (`NoOpLocalAdapter`), make zero outbound requests, and require no API keys.
