---
description: Make one ARLO house style more accurate from the vault's sources and PDFs
argument-hint: <style id, e.g. bungalow>
---
Refine the ARLO style `$ARGUMENTS`.

1. Read `vault/Styles/` to find the note whose `id` is `$ARGUMENTS`, plus the layout and source notes it links to.
2. Read every PDF in `vault/Sources/PDFs/` and every source note, and collect concrete numbers for this style: widths, depths, raised first floor, floor-to-floor, roof pitch, eaves, window sizes and spacing, porch and bay sizes, entry position.
3. Update the note's front matter with better numbers. For each change, add a line under "Signature parts" or "Composition rules" with the source and page. Update `confidence` to say what is now sourced and what is still typical.
4. Run `node tools/build-styles.mjs`.
5. Render the house in a headless browser and look at it against the note. Fix the note (or the renderer in `index.html`, if a rule can't be expressed) until it matches.
6. Summarize what changed and which numbers still have no source.
