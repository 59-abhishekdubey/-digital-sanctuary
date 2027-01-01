---
trigger: always_on
---

# Code Quality & Engineering Standards

- **Modular Architecture:** Keep screens, UI primitives, domain data, services, hooks, and utilities cleanly separated under `src/`. Avoid monolithic single-file components.
- **Strict Validation & Safe Persistence:** Validate all persisted and imported data with schema guards (`src/utils/validation.js`). Handle corrupted/unavailable `localStorage` gracefully without crashing.
- **No XSS or Injection:** Never use `dangerouslySetInnerHTML`, `eval`, or `new Function`. Escape/neutralize CSV cells starting with `=`, `+`, `-`, or `@`.
- **Semantic HTML & Keyboard Access:** Use native `<button>`, `<a>`, `<input>`, `<label>`, `<fieldset>`, `<main>`, `<nav>`, and `<dialog>`-style accessible modals (focus management, `Escape` to close, ARIA labels). Never attach click handlers to plain `<div>` elements.
- **Responsive Down to `375px`:** Design mobile-first with zero horizontal overflow at `375px` width and comfortable touch targets (`min-h-[44px]` where interactive).
- **Clean Tests & Zero Warnings:** Keep pure business logic testable under Node (`tests/*.test.js`). Every change must pass `npm test`, `npm run lint` (`--max-warnings 0`), and `npm run build`.
