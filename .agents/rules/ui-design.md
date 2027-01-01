---
trigger: glob
globs: ["**/*.jsx", "**/*.css", "tailwind.config.js", "index.html"]
---

# Calm Sanctuary UI Design Rules (Iteration 2)

- **Zero-Typing Primary Flows:** Primary wellness flows must feel effortless and playful through tappable chips, visual scenario cards, flip cards, sliders, icon tiles, and pre-built quest packs. Never confront users with a blank textarea as the primary step — tuck optional custom input behind a collapsed `+ Add custom label` toggle.
- **Playful, Low-Stimulation Tactility:** Blend cozy indie-game delight (gentle hover lifts, active press feedback, blooming SVG flora, fireflies, lanterns, Dewdrop rewards) with a calm muted palette (`Sage`, `Ocean`, `Dusk`). No jarring flashes, loud confetti storms, or neon clutter.
- **Light & Dark Modes:** Maintain WCAG AA contrast (`≥ 4.5:1` body text, `≥ 3:1` large/UI) in both Light Sanctuary and Dark Sanctuary across all 3 accent palettes (`Sage`, `Ocean`, `Dusk`). Reserve alert reds (`--crisis` + `--crisis-text`) strictly for crisis help or destructive confirmation.
- **Reduced Motion:** Guard all breathing orbs, firefly glows, card flips, hover springs, and progress transitions with `prefers-reduced-motion: reduce` and the in-app motion preference. Provide calm static alternatives.
- **Zero Guilt Mechanics:** Celebrate Rest Days with calming night-flowers or fireflies. Never show broken streak counters, wilting plants, countdown urgency, or shaming copy.
- **Offline SVG & System Typography:** All maps, companions, badges, and illustrations are crafted as inline SVG/CSS — zero external fonts, images, or audio CDNs.
- **Responsive Down to `375px`:** Every card deck, map landmark, heatmap tile, and sound pad must fit cleanly at `375px` width with zero horizontal overflow and comfortable touch targets (`min-h-[44px]` where interactive).
