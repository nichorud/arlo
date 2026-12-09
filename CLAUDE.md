# ARLO – Automated Residential Lot Optimizer

ARLO tests housing on real Illinois lots: pick a lot, lay out room bubbles, generate floor plans, see the mass on real terrain, choose a house style, export OBJ for Rhino. Scope for now: **typical Illinois houses only**. The rest of the US comes later.

Live site: https://nichorud.github.io/arlo/ (GitHub Pages serves `index.html` from `main`).

## Layout of this repo
- `index.html` – the whole app: one self-contained file, inline CSS and JS inside a `{ }` block, Leaflet from cdnjs. No build step for the app itself.
- `vault/` – the Obsidian vault and ARLO's knowledge base. Open this folder in Obsidian.
  - `Styles/` – one note per Illinois house type. **The YAML front matter drives how ARLO draws the house.** Field names must match `vault/Templates/Style template.md`.
  - `Layouts/` – typical plans and the layout principles behind the floor-plan rules.
  - `Code/` – IRC basics, Chicago zoning, town presets.
  - `Spaces/` – room sizes and clearances (should match the `RT`, `MINW` and `RULE` tables in `index.html`).
  - `Sources/` – one note per book, PDF or site; PDFs live in `Sources/PDFs/` (gitignored).
- `tools/build-styles.mjs` – reads `vault/Styles/*.md` → writes `styles.json` and refreshes the embedded copy in `index.html` between `/*STYLES:BEGIN*/` and `/*STYLES:END*/`. Run `node tools/build-styles.mjs` after any style-note change. No dependencies.
- `styles.json` – generated; the live site fetches it and falls back to the embedded copy.

## How the app is organised (index.html)
- Flow: **Site selection → lot check on satellite → Floor plan bubbles → Floor plans → Mass → Style**. `afterSite()` opens the lot check (`#sitec`); Continue opens the planner (single family) or the massing (multifamily).
- Data: Cook County parcels (Socrata `77tz-riq7`), Overpass (OSM buildings, roads, sidewalks), AWS Terrarium elevation, FEMA NFHL, Nominatim and Photon (both limited to Illinois).
- Lot frame: local x across the lot, y from rear (0) to front (D). `toWorld`/`toLocal` convert.
- Planner: `RT` room types, `PROG` default bubbles, `RULE` hard rules, `ADJR` adjacencies, `genHouse` → `S.plan.gen` (rooms, doors, windows per floor).
- Styles: `STYLE_DATA` → `mkSty()` → `STY`. `calc()` sizes the main box from the style (raise, floor height, width cap, attic). The renderer in `draw()` (`if(b.main){…}`) composes the façade: even bays, windows stacked floor over floor, door per style, raised foundation with basement windows, steps to every raised door, front bay, porch, dormers, cornice. Side windows come from the plan, snapped into shared columns.
- `buildOBJ()` exports the same massing in feet, z up.

## Working rules
- Keep `index.html` a single self-contained file that runs from `file://`, GitHub Pages and the Claude artifact preview (where outside fetches are blocked, so the embedded styles matter).
- Every number added to a style note needs a source and page in the note, or a mention in its `confidence` field that it is a typical value.
- Don't add copyrighted book text to the repo. Quote at most a short phrase with its page; put numbers in your own words.
- After a change, check it in a headless browser (Playwright is the usual tool): load `index.html`, open the sample lot, run Plan → Generate → Generate mass → Style, screenshot each style, and watch the console for errors.
- Code basis: 2021 IRC as the baseline; Chicago has its own code (Title 14B). Flag anything that should be checked against the local code.

## Slash commands
See `.claude/commands/`: `/refine-style`, `/add-style`, `/add-source`, `/check-house`, `/sync-rules`.
