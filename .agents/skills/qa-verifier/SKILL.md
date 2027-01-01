---
name: qa-verifier
description: >-
  Runs objective automated checks (npm test, npm run lint, npm run build) and live browser smoke
  checks (desktop 1280x800 and mobile 375x812, console errors, persistence across reloads,
  keyboard navigation, light/dark modes, reduced motion). Use to verify each finished slice and
  before final release. Do NOT skip failing checks.
---

# QA Verifier Skill

## Steps
1. **Automated Suite:** Run `npm test`, `npm run lint`, and `npm run build`. Fix any warning or error immediately before proceeding.
2. **Privacy Sweep:** Verify no unintended external fetches or secrets exist in `src/` or `dist/`.
3. **Live Browser Check:** Start local preview/dev server and inspect in the browser:
   - Desktop viewport (`1280×800`) and Mobile viewport (`375×812`) with zero horizontal overflow
   - Zero console errors and zero uncaught page errors
   - Navigation works across all core screens (`Home`, `Check-In`, `CBT`, `Journal`, `Insights`, `Calm`, `Care`, `Safety`, `Settings`)
   - Data persists across full page refresh
   - Light & Dark themes remain clearly readable
   - Keyboard Tab traversal reaches interactive controls with visible focus rings and `Escape` closes modals
   - `Need help right now?` opens crisis resources in 1 tap
4. **Clean Up:** Record exact pass/fail evidence and flag any item that could not be verified automatically (e.g., Web Speech microphone or audible sound output in headless browser).
