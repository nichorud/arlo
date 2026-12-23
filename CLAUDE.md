# ARLO – Automated Residential Lot Optimizer

ARLO tests housing on real US lots: pick a lot, start from a real precedent house, lay out room bubbles, generate floor plans, see the mass on real terrain, choose a house style, export OBJ for Rhino. Houses are built from **real, sourced precedents** in `vault/Precedents`.

Live site: https://nichorud.github.io/arlo/ (GitHub Pages serves `index.html` from `main`).

## Layout of this repo
- `index.html` – the whole app: one self-contained file, inline CSS and JS inside a `{ }` block, Leaflet from cdnjs. No build step for the app itself.
- `vault/` – the Obsidian vault and ARLO's knowledge base. Open this folder in Obsidian.
  - `Precedents/` – real house plans (Sears 1921, HABS, NHS Chicago, 1940s–50s plan books, documented types). Each has front matter plus an `arlo-plan` JSON block with rooms in feet (x from the left seen from the street, y rear→front), entries and garage. `_Rules from precedents.md` is generated.
  - `Styles/` – one note per house type (21, nationwide). **The YAML front matter drives how ARLO draws the house.** Field names must match `vault/Templates/Style template.md`.
  - `Layouts/` – typical plans and the layout principles behind the floor-plan rules.
  - `Code/` – IRC basics, Chicago zoning, town presets.
  - `Spaces/` – room sizes and clearances (should match the `RT`, `MINW` and `RULE` tables in `index.html`).
  - `Sources/` – one note per book, PDF or site; PDFs live in `Sources/PDFs/` (gitignored).
- `tools/build-styles.mjs` – reads `vault/Styles/*.md` and `vault/Precedents/*.md` → writes `styles.json`, `precedents.json`, the generated rules note, and refreshes the embedded copies in `index.html` (`/*STYLES:BEGIN*/…/*STYLES:END*/`, `/*PREC:BEGIN*/…/*PREC:END*/`).
- `tools/precedent_data.py` – the source data used to write the first precedent notes. Edit notes directly from now on, or add records here and rerun it (it rewrites every precedent note). Run `node tools/build-styles.mjs` after any style-note change. No dependencies.
- `styles.json` – generated; the live site fetches it and falls back to the embedded copy.

## How the app is organised (index.html)
- Flow: **Site selection → lot check on satellite → Floor plan bubbles (starting from a precedent) → Floor plans → Mass → Style**.
- Precedents are chosen automatically, never by the user: `precScore(p, prog)` combines location (`REGION`), lot fit (width and target area), the bubble program (`progOf`: floors, bedrooms, baths, room types) and the chosen style (`STYLE_FAM`). `bestPrec` → `sizeFor` (scale ≤1.3×, fill toward FAR/40% coverage) → `precGen(p, PL, true)` adapts the precedent to the bubbles (match by type and position, fold unused rooms, carve added ones). `refloor` moves rooms when an explicit style implies a different story count. The house is sized to the bubbles (`progArea`: rooms + 10%, never larger than the precedent-based size); `fixProg` raises bubbles to `MINA` and adds a bath to bedroom floors; `tidyBubbles` spreads overlapping bubbles. Unused precedent rooms and leftover gaps go to the requested neighbors, never to invented flex rooms; the dining room trades places to sit beside the kitchen. Upper floors of single-family houses are laid out fresh by `upperPlan()` (stair over the one below, landing at its head, one straight hall, bedrooms at the ends, baths and closets beside the stair, oversized bedrooms get closets, no blank attic, side hall on houses under 17.5 ft; see `vault/Layouts/Upper floors.md`). Two-flats, three-deckers and greystones are never used for single-family houses. After adapting, `circulate()` makes each floor work as a house: gaps in the transcribed plan become halls (long, 2.5–5.5 ft wide) or closets (2 ft deep on a bedroom wall); every room is checked against the access rules in `vault/Spaces/Circulation and room access.md` (private rooms open onto a hall); a straight 3.5 ft hall is added where needed (fallback: shortest passage); baths are reshaped to at least 5 ft wide and no more than twice as long. Exterior doors open only into entries, mudrooms or enclosed porches (else ARLO moves the door or carves a small entry). No bedrooms on the first floor and no kitchens or living rooms upstairs in multi-story houses (flats excepted; `bedsUp`/`pubDown` also fix the bubbles). Baths and closets never stand inside a room (moved to its corner). Halls are trimmed to what access needs and the space given to neighbors. Kitchens have cased openings, reach-in closets have sliding doors, a stair is never a passage; a dining room leads only to the kitchen and a kitchen only to a rear entry, so the back of the house is reached by halls; only the front door counts as the way in. Doors follow the same rules, and swings never overlap (slide, flip into the other room, narrow, else pocket door). Run `tools/bench` after planner changes. `planFromBubbles` runs it on Generate; `regenPlan` on a step-5 style change. `genHouse` is the fallback when story counts differ. `garType` picks the garage: detached off the alley, door facing it (`hasAlley`: road data, or the city default); otherwise what the neighbors built (`nbrGarages`: OSM garages and driveways on the lots either side), otherwise attached, rear garage with a side driveway (house kept 11 ft from that line), built into the first floor (`S._igw`, cut out of the plan in `precGen`), or none for city flats and row houses. Side-gabled roofs deeper than 34 ft get a lower rear wing; wide-and-deep ones become hips; no flat-topped pitched roofs. `afterSite()` opens the lot check (`#sitec`); Continue opens the planner (single family) or the massing (multifamily).
- Data: Cook County parcels (Socrata `77tz-riq7`), Overpass (OSM buildings, roads, sidewalks), AWS Terrarium elevation, FEMA NFHL, Nominatim and Photon (both limited to Illinois).
- Lot frame: local x across the lot, y from rear (0) to front (D). `toWorld`/`toLocal` convert.
- Planner: `RT` room types, `PROG` default bubbles, `RULE` hard rules, `ADJR` adjacencies, `genHouse` → `S.plan.gen` (rooms, doors, windows per floor).
- Styles: `STYLE_DATA` → `mkSty()` → `STY`. `calc()` sizes the main box from the style (raise, floor height, width cap, attic). The renderer in `draw()` (`if(b.main){…}`) composes the façade: even bays, windows stacked floor over floor, door per style, raised foundation with basement windows, steps to every raised door, front bay, porch, dormers, cornice. Side windows come from the plan, snapped into shared columns.
- `buildOBJ()` builds the full model in feet, z up (one group per Rhino layer); the orbit view (WebGL2) draws that same model. Every window in the plan must appear in it, under any roof: walls are raised to fit windows, never the reverse.
- After planner or model changes run `tools/bench/all.sh` (36 cases, must be clean) and `node bench/windows.js <0-5>` from `tools/`. After chat changes run `node bench/chat.js <0-2>`. After style or look changes run `node bench/looks.js`. The photo reader (`photoSee`, `photoRead`) is described in `tools/photo/README.md`; `node bench/photo.js` checks the card.

## Status and open work
See `HANDOFF.md`: what has been done, the user's review rules (don't undo them), and the open issues in order.

## Working rules
- Keep `index.html` a single self-contained file that runs from `file://`, GitHub Pages and the Claude artifact preview (where outside fetches are blocked, so the embedded styles matter).
- Every number added to a style note needs a source and page in the note, or a mention in its `confidence` field that it is a typical value.
- Don't add copyrighted book text to the repo. Quote at most a short phrase with its page; put numbers in your own words.
- After a change, check it in a headless browser (Playwright is the usual tool): load `index.html`, open the sample lot, run Plan → Generate → Generate mass → Style, screenshot each style, and watch the console for errors.
- Code basis: 2021 IRC as the baseline; Chicago has its own code (Title 14B). Flag anything that should be checked against the local code.

## Slash commands
See `.claude/commands/`: `/add-precedent`, `/refine-style`, `/add-style`, `/add-source`, `/check-house`, `/sync-rules`.

## How precedents were read
Plans come from public-domain scans. To read one: open the page image (archive.org BookReader `BookReaderImages.php?...&scale=1`, or a Wikimedia Commons HABS sheet), zoom to the plan, and transcribe each room's label and dimensions into rectangles. Record the source page and URL, and say in `kind` whether it is a measured plan or a documented type.
