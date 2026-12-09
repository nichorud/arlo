---
description: Render ARLO's houses and list what looks wrong against the style notes
argument-hint: [style id, or blank for all]
---
Check how ARLO draws ${ARGUMENTS:-every style}.

1. With Playwright, open `index.html`, load the sample lot, choose Single family, run Plan the house → Generate floor plans → Generate mass, then open Style and screenshot the figure for each style.
2. Look at each screenshot next to its note in `vault/Styles/`. List concrete problems: proportions, roof, windows not stacking, missing signature parts (bay, porch, stoop, dormer, cornice), wrong door position, steps missing on a raised entry.
3. Propose fixes, in the note's numbers first and the renderer second. Apply them if I agree.
