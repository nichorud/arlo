---
description: Add a new Illinois house style to the vault and to ARLO
argument-hint: "<style name>"
---
Add the house style "$ARGUMENTS" to ARLO.

1. Check it is a typical Illinois house type (say where in Illinois it is common). If it overlaps an existing note, say so and stop.
2. Research it: vault sources and PDFs first, then the web (Chicago Landmarks, Illinois SHPO, local historic surveys). Create source notes from `vault/Templates/Source template.md` for anything new.
3. Copy `vault/Templates/Style template.md` to `vault/Styles/<Name>.md` and fill every field. Pick a short unique `id` and an `order`. Use only renderer values the template lists (roof, door, porch, dormer, wall …); if the style needs something new, add it to the renderer in `index.html` and to the template.
4. Link a plan in `vault/Layouts/` (create one if needed) and add the style to `vault/Home.md`.
5. Run `node tools/build-styles.mjs`, render it, and fix until it looks right.
