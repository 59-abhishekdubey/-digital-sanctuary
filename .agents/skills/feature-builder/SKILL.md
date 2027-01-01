---
name: feature-builder
description: >-
  Implements one vertical slice of Digital Sanctuary end-to-end (domain data, pure service,
  context action, modular accessible UI, persistence, and unit tests). Use when building or
  upgrading a feature from docs/04-roadmap.md. Do NOT use for read-only audits.
---

# Feature Builder Skill

## Steps
1. **Confirm slice scope:** Read the unchecked target slice in `docs/04-roadmap.md` and check `docs/03-architecture.md` so files go in the right layer (`data/`, `services/`, `hooks/`, `components/`, `screens/`).
2. **Build pure logic first:** Implement validation, calculations, and persistence helpers cleanly under `src/services/` or `src/utils/`. Keep React imports out of pure modules so `node --test` can test them directly.
3. **Wire state & persistence:** Add typed/validated actions to `SanctuaryContext` (or local hook when ephemeral) so changes save locally and survive reloads.
4. **Build calm, modular UI:** Reuse `src/components/ui/` primitives, design tokens, and light/dark classes. Include:
   - Empty, active, and validation/error states
   - Mobile layout down to `375px` with no horizontal overflow
   - Semantic HTML, `aria-label`s, keyboard controls, and `prefers-reduced-motion` safety
5. **Add focused unit tests:** Add or extend tests in `tests/` covering happy paths, empty data, and invalid input edge cases.
6. **Hand off to verification:** Run `mental-health-safety-check` on new user-facing copy and `qa-verifier` before checking off `docs/04-roadmap.md`.
