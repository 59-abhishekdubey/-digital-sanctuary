---
name: repo-auditor
description: >-
  Audits the Digital Sanctuary repository to map files, dead code, missing UI states,
  offline/privacy leaks, and accessibility gaps. Use before major refactors or phase audits.
  Do NOT use for implementing new UI features directly.
---

# Repo Auditor Skill

## Steps
1. **Inventory files & git state:** List workspace files (excluding `node_modules`, `.git`, `dist`) and inspect `git status`.
2. **Check privacy & offline hygiene:** Search `src/` and `index.html` for `http://`, `https://` external URLs (fonts, CDNs, trackers, analytics), `dangerouslySetInnerHTML`, `eval`, or hardcoded secrets. Verify crisis links are the only external navigation links (opened intentionally by user).
3. **Check accessibility & semantics:** Flag clickable `<div>` elements, missing `<label>` / `aria-label` attributes, missing keyboard focus styles, and contrast risks across light and dark modes.
4. **Check dead code & placeholders:** Identify unused CSS/components, missing handlers, TODO stubs, and unhandled empty/error states.
5. **Check baseline tooling:** Run `npm run lint`, `npm test` (if present), and `npm run build` and record exact output.
6. **Output:** Summarize findings grouped by Severity (`Critical`, `Important`, `Polish`) with exact file paths.
