# ARLO handoff: status, plan and open work

Written 12 December 2026, when work moved from a Claude chat session to Claude Code. Read `CLAUDE.md` first for how the app is built. This note covers what has been done, where ARLO is going, and what is still broken.

## The goal
ARLO sits **between a client's idea and an architect.** It helps a client see what could be built on their lot: pick a real US lot, start from a real precedent house, lay out room bubbles, get floor plans that work as a house, see the mass on real terrain, choose a style, and export OBJ for Rhino.

Nicholas (the owner) is an architecture intern who starts an M.Arch at UIUC. He reviews the plans the way an architect would, from screenshots on his phone, so **every plan has to read as a believable house**, not just pass the code checks.

Longer-term wishes he has stated:
- Real houses for the whole US, from real homes and plans.
- Back and side entrances; attached and detached garages.
- Real site conditions and topography.
- Choosing lots from listings like Zillow.
- IBM Plex type.

## How we work
- **Change the planner, then run the benchmark** (`tools/bench`, see its README):
  - `node bench.js` generates 20 houses in 18 places.
  - `node compare.js` checks them against the measured precedents.
  - Don't let the "no new problems" count drop.
- **Check in a headless browser** with Playwright: plan → generate → mass → style, screenshot each, and watch the console.
- **Reproduce what he reports.** When he sends a screenshot, inject his exact bubbles into the page through the `#arlotest` hook (`window.__A`) on a similar lot. `tools/bench/ub.js` does this for a 37×125 Chicago lot. Fix the cause, not the symptom.
- **Keep the vault in step.** Every rule added to the planner goes into the matching vault note (`vault/Spaces/Circulation and room access.md`, `vault/Layouts/Upper floors.md`, `vault/Spaces/Room standards.md`), with a source or marked as typical.
- **Commit and push to `main`.** GitHub Pages serves the live site from it. Until now files were uploaded through the GitHub web page; use git from here on.

## His review rules
These came from his plan reviews. Each one is in the planner and in the vault notes. Don't undo any of them.

**Floors and room placement**
1. No bedrooms on the first floor of a multi-story house. One exception, approved by the owner on 30 December 2026: the primary suite, when someone asks for it (`PL.sd`).
2. No kitchen, dining, living or family room upstairs.
3. A suggested 2-story house is a single-family house. It is never a two-flat, three-decker or greystone unless the user picks one.

**Doors**
4. Exterior doors open only into an entry, foyer, vestibule, mudroom or enclosed porch. Only the front door counts as the way in.
5. Kitchens have no doors (cased openings).
6. Reach-in closets have sliding doors; walk-ins have swing doors.
7. Door swings never overlap.

**Circulation**
8. Every room must be reachable. Private rooms (bedrooms, baths) open onto a hall, landing or foyer, never through another room.
9. Halls are straight and connect the rooms. They don't soak up spare space that should make the kitchen or living room bigger.
10. The stair is never a passage. You enter it only at its foot or head, never from the side of the run.
11. You never walk through the dining room to reach the back of the house. The dining room leads only to the kitchen.
12. A mudroom never opens into a bedroom.

**Mudroom (rule 22, added 12 Dec 2026)**
22. One mudroom per floor, at the rear or side with its own exterior door, never beside the front door and never floating inside a room.

**Buildable checks (rules 23-26, added 13 Dec 2026)**
23. Rooms are rectangles or Ls; halls are strips no wider than 5.5 ft.
24. The kitchen is toward the rear and compact.
25. The family room is kept apart from the living room.
26. Exterior doors are 12 ft apart and open into entries or mudrooms.
`buildable()` in `index.html` enforces them on every floor and lists failures in the plan panel. `TRY_ALT` (off) would try the best four precedents; turn it on only after unreachable rooms and odd shapes are checked in the app too.

**Room sizes and shapes**
13. No baths "floating" in the middle of a room; they sit in a corner.
14. Baths are not long and skinny: at least 5 ft wide and no more than twice as long as wide.
15. Living and family rooms are not small next to parlors (living room at least 180 sf, family room at least 150 sf).
16. No rooms he didn't ask for. Spare space goes to the requested rooms, never to an invented "Flex room" or "Office".
17. The dining room is at least 100 sf and sits beside the kitchen.

**Upper floors**
18. No blank areas. Every floor with bedrooms has a bath. Bedrooms go at the ends, by the windows; baths and closets go beside the stair.

**Bubbles**
19. Bubbles must not pile on top of each other.

**Mass and site**
20. Roofs never end flat at the top.
21. Garages follow the alley and the neighbors:
    - On an alley: a detached rear garage with its door facing the alley.
    - No alley, and the neighbors have detached garages with side driveways: suggest that.
    - Otherwise: an attached garage, or one built into the first floor. Either one changes the first-floor plan and how much of the lot the house can use.
    - A garage beside a house of two or three floors gets rooms above it wherever a plan allows (owner, 30 Dec 2026: "it looks nicer"). One-story houses, alley lots and houses read from a photo keep their garage.

## What has been done
- **Precedent library:** 32 sourced, transcribed real plans. `precScore` picks one automatically from location, lot, bubbles and style.
- **Circulation:** `circulate()` makes each floor work as a house:
  - fills unrecorded gaps with halls and closets;
  - checks every room against the access rules;
  - adds straight 3.5 ft halls where they are needed;
  - reshapes baths and trims halls;
  - resolves door swings.
- **Floors:**
  - `bedsUp`/`pubDown` keep rooms on the right floor.
  - Flats are excluded from single-family houses.
  - `upperPlan()` lays out upper floors from scratch: stair over the one below, landing, one straight hall, bands of rooms.
- **Garages:**
  - `garType` decides from `hasAlley` and `nbrGarages` (the neighbors' OSM garages and driveways).
  - Garage types: detached, driveway to a rear garage, integral (cut into the plan), attached, or none.
- **Roofs:** a rear wing on deep side-gabled houses, hips on wide-and-deep ones, and no flat tops.
- **The last round (11–12 Dec 2026),** from his screenshots of a 2-story house on a 37 ft Chicago lot:
  - `tidyBubbles` spreads suggested bubbles apart, and the new "Spread out bubbles" button does the same for his own arrangement.
  - `fixProg` raises bubbles below their minimum sizes, makes a small downstairs bath a powder room, and adds a bath to any bedroom floor that has none.
  - The house is now sized to the bubbles (`progArea` in `sizeFor`). It can only get smaller than the precedent-based size, never bigger.
  - Unused precedent rooms and big leftover gaps fold into the requested neighbor room instead of becoming "Flex room" or "Office".
  - The dining room trades places to sit beside the kitchen.
  - Small rooms tucked into another room go to the end beside a hall or stair, so they can have a door.
  - `upperPlan` changes:
    - narrow bands beside the stair take baths and closets;
    - bedrooms go to the ends of the floor;
    - an empty end band takes a bedroom, and a bedroom trades places with a bath that sits at an end;
    - oversized bedrooms give their extra to a closet wall or walk-in closet;
    - no blank attic area in dormered half stories;
    - houses under 17.5 ft wide get a side hall.
- **Benchmark at handoff:** 8 of 20 houses have no new problems, 7 are fully clean, 25 issues in all. The four "leftover flex room" flags are gone.

## Still open, roughly in order
1. **Check the test copy.** `tools/bench/upper.js` should match the `upperPlan` slice of `index.html` (from `/* ---------- upper floors:` to `/* ---------- circulation:`). Update it whenever `upperPlan` changes.
2. **#12 modern house (Austin, 3 floors) is the worst case.**
   - The kitchen and family room don't fit.
   - The stair, mudroom, living room and an upstairs laundry can't be reached.
   - There is a leftover flex room, and the entry is 98 sf.
3. **#5, #11 and #16 colonials (Martha Washington):** an odd-shaped bedroom upstairs, and the first-floor hall can only be reached through another private room.
4. **#3 foursquare and #8 cape:** circulation is about 28% of the floor (real houses run 3–24%). #8 also has its stair unreachable, and its kitchen isn't next to the dining room.
5. **#7 cape (cassens-garage):** the metric says the kitchen isn't next to the dining room, even though the plan looks close. Check whether the metric or the plan is wrong.
6. **#1 and #6 Vixen cottage:** the family room doesn't fit. #15 pyramidal: the family room is 121 sf and the metric flags rooms as unreachable. The app reports no failures, so the metric and the app may disagree.
7. **#13 Spanish:** the dining room is 6.5 ft wide.
8. **First floors:** halls can still jog, and on a nearly square stair the foot can face a room.
9. **Row house (#17):**
   - The rear bedroom reaches the landing through a long narrow strip of itself; hall pruning gave it a hall slice.
   - Front and rear bedroom names are swapped.
   - A third bedroom doesn't fit on 16 ft.
10. **Upper floors larger than the program** can still label a leftover band "Office" or "Laundry". Consider making the upper floor smaller, or giving the space to bedrooms and closets.
11. **Duplicate room names** come from the seeded bubbles (two "Bedroom 3" in #4).
12. **The bubble box changes size when you press Generate,** because the house is resized to the program. Consider sizing it to the program before the bubbles are shown.
13. **The comparison report** (`tools/bench/mkreport.js`) wasn't rebuilt this round.

## Where things are
- `index.html`: the whole app.
  - Planner: `planFromBubbles` → `bestPrec` → `sizeFor` → `precGen`, which runs `upperPlan` and `circulate`.
  - Test hook: open the page with `#arlotest`.
- `tools/bench/`: the benchmark and test scripts.
- `vault/`: the Obsidian vault, ARLO's knowledge base.
- Live site: https://nichorud.github.io/arlo/

## Chat replaces the bubble diagram (latest)
- Opening the planner now generates a plan straight away (`openPlanner`); the bubble board, room list and bubble buttons are hidden by CSS. The flow has four steps: Site, Floor plan, Mass, Style.
- The side panel has a rule-based chat (`chDo`, no AI, no server): add/remove/resize/move rooms, add or remove a floor, change style, undo, start over, list problems. It edits the hidden room list (`PL.floors`), then clicks `#pgen` to regenerate and reports the "Not buildable" failures.
- `tools/bench/bench.js` now forces `#pgen` to read "Generate plan" before clicking, because the plan exists already. Bench with the flag off: 89 issues, 21 old checks (unchanged).
- Open: the chat knows no synonyms beyond its regex lists; a 3-story house on a narrow lot still gives a huge top-floor bath.

## Template first floor (default now)
- `tmplPlan()` lays out the first floor of multi-story houses in three bands (see `vault/Layouts/First floor template.md`): entry and living at the street, the stair beside one straight hall, dining by the kitchen, mudroom in a rear corner. Every room is a rectangle; the stair has its landing at the foot. Precedents only give the program and the stair side. `circulate` no longer trims halls on these floors (`TMPL_USED`).
- It steps aside (old band planner, then the precedent) when the house is wider than 34.5 ft, the lot is too shallow, a garage is built into the first floor, or the house is one story. A second bay for wide houses and a single-story template (bedrooms on the same floor) are the next jobs.
- Bench (template on): 60 issues against 89, old checks 23 against 21; the rest come from the cases that still use the precedent path (#5, #8–#18).
- `FIRST_BANDS` now defaults to on; `localStorage.arloBands='0'` turns it off.

## Mass follows the plan (latest)
- The mass screen shows only the 3D house, with Back to floor plans and Generate drawings (`body.massview`, `setMassView`). There is no style step any more: the style is changed in the chat or by a photo.
- The front facade now draws the plan's front windows and front door by their plan positions, floor by floor (`planFront`, `planDc` in `draw()`); the right side already used plan windows. Floor count, footprint and style come from the generated plan.
- Stairs: a stair is at least 12.5 ft long (16 risers, 15 treads; IRC R311.7), has a landing at its foot, and the upper stair stands over the lower one (`STAIR0`). Closets are at most 8 ft long; bedroom doors always swing into the bedroom.
- Open: wide houses (over 34.5 ft), single-story houses and built-in garages still use the precedent path.

## Kitchen and hall rules (latest)
- Kitchen: at least 80 sf, 8 ft wide, never smaller than any bathroom (`buildable`, `compare.js`, and a `circulate` step that widens it into hall/dining/family space).
- Open: wide (>34.5 ft) and one-story houses still use the old path, where halls can be blobs or jogs (bench cases 13, 16, 19). Next step is a template for those.
- Style change no longer regenerates the plan. The mass screen shows all floor plans on the right third.

## Centre-hall planners and benchmark state (latest)
- `centerPlan` (one story) and `centerMulti` (2–3 stories, plus a narrow one-column variant under 21.5 ft wide) in `index.html` lay out every floor on one skeleton: a 3.5 ft hall, a stair cell with a hall closet, entry below and landing above, a rear row (kitchen, dining or family room, mudroom). Output arrays carry `tm` and `ctr` flags. They are tried before `tmplPlan`/`firstPlan` and fall back to them when a program does not fit.
- Closets belong to a bedroom (`owner`) and open only into it; two bedrooms may share a back-to-back closet wall. Closets and pantries are capped (`capSmall`) on the older planner paths; centre-hall output is exempt.
- (Replaced on 30 December 2026.) An integral garage is now picked automatically by `garUp`; see review rule 21 and round 5 below.
- `bandMulti` (two-story houses, 14–31 ft wide, at least about 40 ft deep) lays out bands from the rear: kitchen and mudroom, a middle band (stair, 3.5 ft hall, dining or a bedroom beside it), then entry and living room at the front. The ground floor is walked through room to room (living, dining, kitchen), as in real narrow houses; the only hall is the short one upstairs, with a landing at the stair's front end. `centerMulti` builds both plans and keeps the one with the lower circulation share.
- Benchmark (`tools/bench`): 0 issues, 20 of 20 clean. The shallow case (#10, 28 x 25 ft) got there with three rules in `centerMulti`: no ground hall when only the entry and stair stand beside it (walk-through), a 5 x 5 ft mudroom with the kitchen wrapping under it when the rear row is 10 ft or deeper, and a 7 ft wide entry or landing with the closet running along the outer wall beside the stair for both depths.
- Still to write in the vault: `Layouts/Center hall plan.md`, `Layouts/Band plan.md`, `Spaces/Primary suite.md`; update `Spaces/Stairs and circulation.md` with IRC R311.7 numbers.


## Lot-coverage growth (latest)
`sizeFor` grows the house toward a typical footprint when the lot has land to spare: about 25% of the lot (Trulia lot usage research; Zillow puts floor area just under 35% of the lot), up to about 33% on small lots. Growth is capped at 1.15× linear, at 34 ft wide (multi-story) or 44 ft (one story), by the zoning plate, and so no precedent room exceeds 95% of the real maximum for its type. It uses only the selected lot's area and shape. `autoStyle()` resets a saved style on every new lot. `ensureEntries` no longer treats an Entry as a valid home for a side door when a mudroom exists. Benchmark: 20/20, 0 issues.

## Chat options and OBJ layers (latest)
- Chat panel is one third of the screen (floor-plan step). New commands: set bedroom/bath count, swap two rooms, move a room next to another, flip left to right, garage (attached, detached, integral, breezeway, driveway, none), make every room or the whole house bigger or smaller, list rooms. Undo also restores the garage choice.
- OBJ export (when a plan exists) now writes the building as separate groups, which Rhino imports as layers: `walls` (exterior 6 in, interior 4 in, cut around doors and windows), `doors`, `windows`, `stairs` (treads, U-stairs with landing), `floors`, plus `roof`, `porch_and_bay`, `massing_solid` (the old solid block, hide it), `terrain`, roads, sidewalks, `context_buildings`, `lot_line`, `plan_floor_N`. Not yet checked inside Rhino itself.

## Smarter chat (latest)
- Front end: polite words stripped, synonyms and typos fixed (`chNorm`, `chFix`), several requests in one message (`chSplit`), "it/that" refers to the last room named, dimensions ("12 by 14"), amounts ("a bit", "twice"). Questions: where, how big, how many, why, "fix it" (drops rooms that do not fit).
- Edits laid over the generated plan (`PL.ops`, applied by `chApply` after every generation, so they survive later changes and flow to the plan, the mass and the OBJ): window size/type/add/remove per room and side, front door position, cased openings between living spaces. Habitable rooms always keep a window; high windows only for baths and laundry.
- Style tweaks (`S.so`, laid over the chosen style by `stOf`): porch, roof shape and pitch, dormers, bay window, cornice. House width/depth (`S.uw`, `S.ud`, read in `sizeFor`). All reset on a new lot; picking a style card clears `S.so`. Undo restores all of it.
- One row of suggestion chips only.

## Chat edits that stay local (latest)
- Every bedroom has its own label: Primary bedroom, Bedroom 2, 3 … (`chNames`, run after every generation; other repeated room types are numbered too).
- After the first chat edit the plan keeps its precedent (`PL.pin`, preferred unless it has two or more extra rule failures), so a small change does not swap the layout. Cleared by "start over".
- "Add a closet to the top bedroom" (`closet` op, `chCarve`): cuts a closet into that one room, against an inside wall, off the outside walls, out of the door swings, leaving the room at 70 sf or more; nothing else moves. The room is picked by name ("bedroom 3"), floor, or position ("top" = rear on the drawing, "bottom" = front); if more than one fits ARLO asks which.

## Closets (latest)
- Generation: every bedroom gets a closet unless it cannot keep 70 sf and 7 ft width (8 of 39 benchmark bedrooms were missing one because a neighbour's walk-in or loose closet was counted as theirs; now a walk-in serves only the primary bedroom and a loose closet only the first bedroom beside it). The closet goes flush to a room corner so the room stays a rectangle or an L; only a room with no such corner gets one set in from the end. Back to back, a second closet avoids standing behind the first (staggered along the shared wall, each opening into its own room). 3 of 39 bedrooms still have none: they are 8–9 ft deep.
- Chat "add a closet to bedroom 2 / the left side of bedroom 2": long side runs along the wall it leans on, 2 ft out, flush to a corner, never on an outside wall or in a door swing; says so when no wall qualifies.
- Primary bedrooms are always labelled "Primary bedroom".
- tools/bench/bench.js clicks #preset through the page (the button is hidden now). It had been timing out silently since the chat-only screen, so earlier "20/20" readings after that point came from an old out.json; the fresh run is 20/20.

## Chat, round 3 (latest)
- Chat can add N windows (spread in free wall gaps, says how many fit), add/remove outside doors, set door type (pocket/slide/swing, by room name), rename rooms, change wall material, ceiling height, street direction, and answer lot coverage/FAR and styles questions. Notes from earlier ops are only repeated while their op is in the message.
- Mass screen: mass on the left top, floor plans under it, a second chat (`#mchat`, `#mlog`, `#min`) on the right third. `chSay` writes to the log of the screen shown. Each command redraws the mass and the plans. Fits 900 px tall without a page scroll (`.figw` height is `100vh - 235px`).
- Mass chat, more commands (all write `S.so`, shown by `stOf`): porch depth in ft and column kind, eaves/overhang, parapet, roof pitch as "N in 12", gable direction, foundation raise, stoop, front window bays, separate front/side wall materials, reset the style tweaks, and answers for building height and roof pitch.
- Rule: every floor of every house gets at least one window on the street wall (`frontWin`, run before chNames in `planFromBubbles`; living room first, then family, office, bedrooms, dining, kitchen, entry as a high sidelight). Before it, 16 of 35 benchmark floors had none. Also: adding a garage now keeps the floor area by making the house longer instead of narrower (cap in `sizeFor`, `Tcap` × 1.12).

## Cook County parcel runs (latest)
- `tools/bench/fetch-cook.mjs` samples real parcels (`NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=… node bench/fetch-cook.mjs 600` behind a proxy); `tools/bench/cook.js` plans a house on each (`PARCELS=file.json` to run a subset) and tallies issues by lot width. First run: 865 parcels, 105 with problems, all but a few at lot widths 27, 28, 30 and 31 ft (very common Chicago lots) and 45-69 ft.
- Fixed generally: stray fragments (thin strips, small nubs, pieces cut off from their room) go to the neighbor they share the longest wall with (`tidyParts`, kept only if no room loses access); an upper floor that cannot hold its program drops the walk-in closet, then extra bedrooms, and says so. The Cook subset went from 105 to 73 lots with problems.
- Still open (the 12 new benchmark cases 21-32 show them): sears-rodessa on 27-28 ft lots (primary bedroom 6 ft wide, jogging halls, Bedroom 2 only reached through another room), 19-20 ft shotgun lots, 53-57 ft lots with a shallow depth, rooms stepped like a staircase (`rectOrL` in the code can flag them, but turning it on breaks access in cases 1 and 17 until the reshape works on the grid before access is checked), and the sears-stone-ridge one-story plan on 30x100.
- Benchmark is now 32 cases (20 original, all clean; 12 from Cook lots) with extra checks: front window per floor, one entry per floor, one front door, no empty bedrooms, every 'Not buildable' rule.
- Lots too small for a house (after setbacks, under the 12 ft limit in `calc`) are hidden from the lot overlay and can't be selected (`lotFits`).

### Cook County follow-up
- parcels 865 with problems 71 console errors 0. Changes since the first run: stray fragments no longer bounce between rooms, `TRY_ALT` is on (next-best precedent when the first leaves rules unmet, stops at the first clean plan), long narrow rooms are flagged (`buildable`), (a 30% cap on stretching a precedent along its length was tried and reverted: the Cook sample got worse, 42 -> 71 lots with problems). Benchmark: original 20 clean; cases 21-32 still fail on 19-20 ft shotgun lots, 53-57 ft shallow lots, and 27-28 ft one-story lots (a one-story precedent on a 21 ft wide house gives a 6-7 ft primary bedroom; narrow deep lots should prefer a two-story precedent, which needs a precScore rule).

### Narrow lots
- A one-story precedent gets a penalty when the house would be under 24 ft wide (`precScore`), so 25-30 ft lots build up. Cook sample: all 60 failing lots at 26-33 ft pass. A precedent-oversize penalty was tried and removed (it pulled in sears-stone-ridge on 30 ft lots).
- `lotFits` now needs a 14 ft wide, 18 ft deep envelope after setbacks (lots 19 ft wide or under, and lots about 60 ft deep with Chicago setbacks, are hidden).
- Benchmark 29/32 clean (cases 23, 27, 28 open: 31 ft vallonia upstairs access, 53-57 ft split-level family room beside the living room).

### Orbit view (mass screen) (old: replaced by "Orbit model and street windows, rebuilt" at the end)
- `Fixed | Orbit` switch at the top left of the mass figure. Orbit draws the exported OBJ massing (`buildOBJ`) on a canvas with a depth buffer (software rasterizer, flat shading, windows and doors biased toward the viewer so they sit on the walls): drag to turn, shift-drag or right-drag to pan, wheel, pinch or +/- to zoom, Reset, arrow keys. It rebuilds from `render()` when the house changes. The ground is the context colour over the whole rectangle (`body.massview .fig` background).

### Orbit rework (shared with the Rhino export)
- `buildOBJ` now emits the facade as solids in their own OBJ groups: `foundation`, `porch` (deck and posts), `porch_roof`, `steps` (landing and treads to the front door and to every rear or side door whose sill is above grade). `facadeGeo` takes the porch and step position from the plan's real front door (`kind:'front'`). Steps use risers of 7 in or less and 2 x riser + tread = 25 in.
- Walls start at the main building's first-floor level (`zFm`, the same as the roof) and the top floor's walls stop at the eave line; windows that would stand above the wall (attic floors) are left out.
- Orbit drops `massing_solid` when the plan walls exist, colours walls from the style's materials (`S.so.wall`, `S.so.wallS`, so chat material changes show), draws outlines where faces change plane, starts from the street side (`az` 215), stops zooming out where the terrain ends (`zmin`), pans within limits, renders at half resolution while dragging, and shows every mapped building on the ground grid (`allBl`; terrain margin is now 100 ft).
- Test: `scratchpad/sweep.js` style (headless, stubbed `site.bl`): bungalow, foursquare, rowhouse, ranch, cape, craftsman.

### Architectural Graphic Standards (2003) read in full
- Source note `vault/Sources/Architectural Graphic Standards for Residential Construction.md` (PDF in `Sources/PDFs/`, gitignored). Spaces notes Kitchen, Bathroom, Stairs and circulation updated.
- Code: a kitchen's windows add up to 10% of its floor (second window on another outside wall if needed). Benchmark checks (`compare.js`): powder room not off living/dining/family, kitchen door at least 32 in, kitchen glazing at least 10%, stair at least 36 in. Four new cases (75 x 100, 100 x 200, 40 x 100 lots; a custom-grade program) from the book's lot types and housing grades.

## Floor-plan wall drawing and orbit windows (latest)
- Orbit: windows are translucent grey glass with white frames (blended in a separate pass, never in the Z-buffer); roofs and walls have real thickness (`wallT()`, rafter table); top-floor walls stop at the eave; knee walls follow IRC R305 headroom.
- Plans (`drawPlan`): `wallBands(g)` gives exterior and interior wall rectangles (lines within 0.2 ft merged). Each band is cut at every door, opening and window, then drawn in two passes: black outline (`.pwo`), grey fill (`.pwf`). Openings are therefore real gaps. Doors show leaf plus dashed swing arc. Floors: hardwood plank hatch, bath tile.
- Open: a few thin wall stubs remain where interior lines are cut near stairs/closets.

## Floor finishes (chat)
- `PL.fin = {all, fl, types, names, plank, tile}`; `finOf(room, floor)` picks the finish (hardwood default, tile in baths); `finDefs` draws the hatches: uniform hardwood planks (7 x plank width, staggered rows), tile squares, carpet dots, concrete speckle. Chat: "carpet in the bedrooms", "tile the kitchen", "hardwood upstairs", "wider planks", "4 inch planks", "24 inch tiles", "reset floors"; undo restores it.
- Planner: stair is one rectangle on every floor (restored at the end of `circulate`); primary bath is beside the primary bedroom (labels swap, or a leftover closet joins the bath). Bench checks added for both and for a stair end opening onto a hall. 36/36 clean.

## Orbit model and street windows, rebuilt (latest; replaces the earlier orbit notes)
- **Left and right:** the lot frame used to be mirrored against the plans. Local x now runs left to right as seen from the street, as drawn (`axes()`, `selectParcel`); the OBJ writer flips x so Rhino and orbit match the plan. Older saved parcels are converted by `v2`.
- **Rule: a window in the plan is always in the model.** `calc()` raises the walls to full height on every floor under any roof (no knee walls), so roof type never hides a window. `tools/bench/windows.js` checks every plan window in 21 styles under 4 roofs, that nothing covers it, that the front door is at its plan place, and that style never changes the plan's windows.
- **Street windows** (`planFromBubbles`, in order): `frontWin` (one per floor), `sashWin` (widths in 3 ft sashes), `streetWin` (a room with 13 ft or more of street wall gets two evenly spaced windows), `symFront` (mirrored pairs from the outside in; stairs, halls and baths may take the twin), `stackWin` (lines up floors within 5 ft), `garWin` (none into an attached garage), `doorWin` (none on a door).
- **Model** (`buildOBJ`): outside walls are one mesh with the openings cut through; roof slabs with eaves, gables, trim, sills and lintels, shutters, bay round the real plan window (`bayOf`), porches with posts and 36 in railings, dormers, chimney, garage. One Rhino layer per kind of part. `FAC` holds the colours per style (typical choices).
- **Orbit** (WebGL2, no library; `soft()` is the fallback without WebGL): materials drawn in real feet by the shader, shadows, neighbours that fade when they stand in the way. `polygonOffset(1,0)` and dropping faces seen from behind stop inside walls bleeding through; keep both.
- **Benchmark:** `tools/bench/all.sh` runs it in four parallel parts (about 45 s) and compares. New check: no window stands on a door.
- Open: furniture blocks (waiting for the user's DXF/SVG), the 30x100 one-storey lot with an unreachable Bedroom 2, Cook County sample not rerun since this change.


## Façade controls, photos, and chat moves that work (latest)
- **Mass = plan, always:** the plan locks the house size and garage type (`PL.lock`, `planLock`). When street data loads after the plan, `resync()` redraws the plan with the same precedent and rooms, and says so in the chat. `dormersOf()` is the one dormer rule for the fixed view, orbit and OBJ.
- **Street windows:** `gapWin` allows at most 7 ft of blank wall between openings and 8 ft to a corner; connected halls count as one wall, the end of a hall takes a slimmer sash, and upstairs the lone window near the mirrored spot moves to make a pair. `bathFront` gives street baths a full-height frosted sash. Sources in `vault/Layouts/Facade composition.md`.
- **Shutters:** all the street windows of a floor or none, one width per floor.
- **Façade settings** in `S.so`, laid over the style, never touching the plan: `cW cT cR cD cS cF cG` (wall, trim, roof, door, shutter, window frame, garage door colours), `rm`/`prm` (roof and porch roof: metal, tile, shingle), `shut`, `chim` (false, true, 'l', 'r'). `facOf` and `matFor` read them.
- **Photos (mass screen):** the Photo button, drag and drop, or paste. Everything happens in the browser; nothing is uploaded. `photoSee` reads the style, walls, roof and porch with a small network whose weights sit in `<script id="phnet">`; it averages four looks at the photo. When sure enough (`PHC`) it switches the style, otherwise it offers its three best guesses as buttons. `photoRead` takes the wall, roof and trim colors from the parts the network found. One photo is one Undo. Accuracy, limits and how to retrain: `tools/photo/README.md`.
- **A look never replans:** style cards, photos, "make it a ranch", roof, porch and wall commands go through `pickStyle` and `lookDone`, which keep the plan and pin the number of floors (`PL.nf`). Only a new ceiling height plans again. "Gable roof" on a house too wide and deep for a side gable turns the gable to the street. `node bench/looks.js` checks it.
- **Chat:** `chTalk` (questions, things ARLO can't draw, another layout, turn a room into another) and `chFace` (colours, materials, shutters, chimney, fuller front) run before the older commands. Rooms are matched by the name on the plan (`chNamed`, `chBubble`).
- **Moving rooms:** the planner ignored positions, so "move" and "swap" used to change nothing. `mvApply` now runs after a floor is laid out and before doors and windows: reorder a column, trade two rooms, or mirror the house (`mvMirror`). `chTry` keeps the first way that really moved the room and breaks no rule, else it gives the reason and changes nothing. Kept in `PL.mv` and `PL.mir`.
- **Test:** `node bench/chat.js <0-2>` from `tools/`: 83 requests on three lots, with undo and mass-equals-plan checked after each. `bench/windows.js` also checks the size after late street data.
- **Deck, patio, doors:** `S.so.deck` ('deck' or 'patio', with `deckW`, `deckD`) is placed by `deckOf()` at the rear door, 3 ft clear of the garage and lot line. `PL.fd` ('double' or 'side') widens the front door in the plan (`wideDoor`), so plan, fixed view, orbit and OBJ agree.
- **Rear windows:** `rearWin` allows at most 14 ft of blank wall on the yard side (typical value).
- **Requests the planner ignores** go to `chForce`: `chGrow` slides a wall (`alt:'wall'` in `PL.mv`), `chCutIn` cuts a pantry, laundry, office or powder room out of a bigger room (`alt:'carve'`). Each is kept only if it breaks no new rule; otherwise the program is put back and the chat gives the reason.
- **Meaning before commands:** `chMean` turns wishes and complaints ("the roof is too steep", "I have 4 kids", "beach house") into commands or a plain answer, before the parser. Add new phrasings there, and a case to `bench/chat.js`. The spell-fixer `chFix` changes unknown words of five letters or more to the nearest word in `CH_VOC`, so add any word a rule depends on to that list.
- **Floors:** `PL.nf` holds a floor count the user asked for, so the style does not change it back. A third floor keeps the house's own two-floor precedent and fills up with bedrooms (`chAddFloor`, `plFits`, `topAlt`). `chDropFloor` moves bedrooms and baths down when a floor comes off, and a one-story plan that breaks a rule is retried narrower and longer.
- Open: balconies can't be drawn; one-story houses on 25 and 30 ft lots still break one or two rules; "make it a colonial" followed by "add a third floor" on a 25 ft lot leaves seven.

### One-story houses (rules, all lots)
- `centerPlan` (centre hall) lays out every one-story house from 21.5 to 41.5 ft wide, whatever precedent it starts from, including precedents with a garage or two floors. `sidePlan` (one hall along the side wall, rooms in a row) takes houses 16 to 22.5 ft wide.
- On wide houses the primary suite is one band of the wide column: bath in the outside corner, bedroom wrapped around it. Bedrooms are at least 9.5 ft deep so a closet fits; if that fails they may be 7 ft (`CP_TIGHT`), and `planFromBubbles0` then tries other proportions first.
- `chDropFloor` brings room sizes back to normal when a floor goes away (primary bedroom 230 sf, living 280, dining 160, kitchen 170, other bedrooms 120 to 190; typical values).
- The closet rule now covers the primary bedroom too (it had skipped it because of a capital letter), and a closet never leaves less than 3.5 ft of wall between the primary bedroom and its bath.
- A bedroom with closets in its corners counts as one plain room in `buildable`. `bench/compare.js` measures the whole shared wall between primary bath and bedroom, not its longest drawn piece.

## Photos change the massing, and the plan still works (latest)
- **What a photo changes:** floors, front width, a front garage where the lot allows one, roof type and gable direction, a second gable toward the street, porch, walls, colors and style. Style cards and chat looks still never change the plan; only a photo (and the floor and width buttons on its card) does.
- **`massTo({fl,w,gt})`** plans the house again quietly in several sizes near the wish (`massFind`, rooms chosen by `massFit`) and keeps the first plan with an empty `planBad()`. If none works, the house stays exactly as it was and the card says so. A house with two or more bedrooms keeps at least two. Asking for other floors right after a massing change starts from the plan before that change (`MB`).
- **`planBad()`** is the in-app list plus the benchmark's own rules. Those now live in one file, `tools/bench/rules.js`; after editing it run `node tools/bench/embed-rules.mjs`.
- **One Undo** brings back the exact plan, size, garage and look from before the photo.
- **New plan rule, for every house:** no room may have its only window facing into an attached garage. The planner turns the plan around; if that doesn't help, the garage goes behind the house on a side driveway (`PL.mg`, `PL.gd`). The benchmark checks it.
- **Kitchen windows:** a room set back behind a hall no longer counts as standing on the outside wall (it lost its window).
- **`crossGable(b,st)`** is the second front gable, one rule for the fixed drawing, orbit and OBJ. In chat: "add a second gable".
- **Tests:** `bash tools/bench/mass.sh` asks 10 massings on the 36 lots (about 3 min; `MASS_T` for fewer). `node bench/photo.js [pictures]` runs photos on four lots. `MASS='{"fl":1}' node bench/windows.js 0` checks windows after a massing change.
- **Limits:** the floors asked for are reached in 313 of 360 requests. The misses are mostly one story on small lots and three stories on shallow or narrow ones. Since then a house can have a front wing and a side wing (see "Houses of more than one volume").

## Drawings, stairs that can be built, and the build check (latest)
**Drawings** are the last step (the Drawings tab, or Generate drawings on the mass screen; Download OBJ is there): site plan, floor plans, elevations, sections A and B, stair section, axon and street perspective on 17 × 11 sheets, exported as SVG, PDF and DXF.
- `window.DWG` cuts and projects the same model as `buildOBJ()`. `d.L` holds lines per pen, `d.F` fills, `d.T` texts; `d.top={L,F,O}` is drawn over the view (cut framing, notes, and the orange figure last).
- Sheet `s-S` (A-303) is the stair section at 1/2 in or 3/8 in = 1 ft. Sheet order and conventions follow `vault/Sources/Grandview construction set.md`.
- `stairGeo()` is the only stair geometry: plans, model and sections all read it. A stair has three notched 2 × 12 carriages, treads with a nosing, risers, soffit and rails. Framing sizes and the 42 in frost depth are typical values.

**Rules added (all houses)**
27. A stair is 36 in clear between the finished walls: `SWU` 7.5 ft on center for a U stair, `SWS` 4.5 ft for a straight one beside an outside wall, 3.5 ft between partitions.
28. At least 3 ft of clear floor at the foot and the head of a stair. On an upper floor the hall meets a straight stair at its head.
29. Doors, their swings and closet doors stay clear of the outside wall's thickness (`OWT` 0.95 ft, the thickest wall, so the plan holds in every style). A closet never takes the wall a bedroom door needs.
30. A hall is one connected space. In houses under 17.4 ft wide the primary suite is at the far end of the strip beside the stair.
31. Under 18.5 ft wide the ground-floor hall ends at the foot of the stair and the living room takes the full width.
32. Outside steps that would cross the lot line turn at a landing and run along the wall; a house built up to the sidewalk keeps a 3.5 ft stoop on it.

**Checks:** `node bench/build.js <0-3> [picture folder]` runs the 36 benchmark cases through the drawings and checks clear widths, landings, doors, windows against walls, risers, treads, headroom and outside steps. `bench/drawings.js <0-3>` checks the sheets. `bench/rules.js` now also fails a hall in two pieces.

**Narrow U-stair houses (about 19 ft wide):** when the strip beside the hall is just short of a bedroom, the walls beside the stair and the hall move 3 in toward the stair (`shift3`), which leaves 36 in clear runs and hall and a 7 ft bedroom. That bedroom gets its own closet. On a 25 ft lot the chat refuses "swap the living room and the dining room" and says why; `bench/chat.js` accepts that refusal.

**Closets, stricter (rules 33-34):** every bedroom has a closet door of its own. If no 7 ft closet fits in a corner, a second search tries a 5 to 8 ft closet (never under 17 sf) on any inside wall, with 7 ft of floor in front. Two bedrooms with a strip between them get two closets side by side, one opening into each. A walk-in opens only into the primary bedroom, its bath or a hall. `rules.js` checks both; houses under 18.5 ft wide are exempt from the closet rule, but all 107 benchmark bedrooms have one now.

35. **A bedroom is never more than 1.75 times as long as it is wide** (`BAR`; the owner rejected a 20 x 8 ft one). Measured on the largest clear rectangle, closets taken off. In the vault's 94 precedent bedrooms the median is 1.16 and 95% are under 1.71. The planners search within that limit; `upperPlan` keeps the primary bedroom out of bands under 9.5 ft deep and sets two baths side by side; a last step in `circulate` turns extra length into a full-width closet. `rules.js` checks it on every case.

## Photo parts, two heights, Tudor, the start page (24 December 2026, latest)
- **What a photo is read for** (`photoParts`, beside the network): the edge of a flat roof (thickness, color), two roof heights, balcony and its railing, how much of the front is glass, dark window frames, a chimney outside a side wall, an open front deck, and white walls in shade. Each part found starts pressed in the photo card and has a chat command: "add a balcony", "thick flat roof", "two heights", "glass front", "front deck", "add a chimney on the side".
- **Brick in photos:** a white porch used to win over the brick behind it. When the network sees brick (`br` in `photoRead`), the wall color is taken from the red-brown pixels.
- **Two heights** (`PL.wing` asks, `PL.wx` is the result; `wingFind`, `wingAdd`, `wingUp`): only the living room is double height. What stands behind it is one floor high with rooms above. Needs about 29 ft of buildable width. `rules.js` fails any other double-height room.
- **Tudor Revival** is style 22: `front_gable`, `half_timber` and `side_chimney` in the style note. `timberOf(b,st)` lays the stucco and boards around the plan's windows, once for the fixed drawing, orbit and OBJ (layers `stucco_panels`, `timbers`). In chat: "add half-timbering". There is no measured Tudor plan in the vault yet.
- **ARLO checks its own plan** (`selfFix` in `planFromBubbles`): when a rule breaks, nearby sizes are tried, then other precedents, and the first clean plan is kept. It stops once the user edits in the chat. `tools/bench/cook.sh` now applies every rule: 397 different real Cook County lot sizes, 0 with faults (18 before).
- **Floors no taller than the stair can climb** (`climbOf`): tall styles keep the plan and get lower ceilings, so treads stay 10 in and risers 7 3/4 in at most.
- **Chicago setbacks follow the lot** (`rearYd`, `sideYd`): rear 28% of the depth (at most 50 ft), sides 10% of the width each (at least 2 ft). They were a flat 35 and 3 ft. All three checked against 17-2-0306-B and 17-2-0309-A (2007 to 2010 copy).
- **Primary bedroom is the largest** (`primBig`, `MBRM` in `upperPlan`; a cost in `centerMulti0`): the bath stands right beside the primary, at the rear end of the hall if that breaks no rule. 4 of the 36 cases still have a larger second bedroom (12, 17, 18 and 24, counted from 0; two of them are one-story): no layout without faults was found.
- **Corner tower** (`tur`, `turOf`): "add a turret" puts an eight-sided tower on a front corner, inside the walls, so the plan stays as it is. A front-gabled house gets a hip roof and a front gable with it. The photo reader can't find towers: a skyline test was right less than half the time, so the photo card only offers a button.
- **Colors in photos** come only from inside the house box and above the lowest window or door, so lawns and paving no longer count as wall. Pale walls in shade move toward their lit part.
- **Site behind the plan** (floor plan tab): `planView`, `siteUnder`, `covSay` draw the lot, setbacks, street, neighbors, garage and porch behind the plan, with House / Whole lot, zoom, pan and the share of the lot covered. The aerial photo button shows only on real lots and has not been tested with live tiles.
- **Start page** (`SC`, `scene`, `stage`, `morph`): a real precedent is drawn as plan, walls, mass, style, then breaks into particles and forms the next house. With reduced motion it shows one finished house.
- **Logo ideas** are in `docs/logo`; A3 with the orange door is in the header and the browser tab.
- **Closets and windows:** a closet cut from a long bedroom leaves at least 4.5 ft of outside wall for the window. A loose closet goes to the neighboring bedroom with the fewest closets, and its door opens there.
- **Benchmark:** `bench.js` had been missing the faults a plan records about itself (`gen[].fails`), so bedrooms without a window passed. It reads them now.

## Floors, photo fronts, drawings page (24 December 2026, latest; replaces older notes where they differ)
- **Taking a floor off keeps the plan** (`keptPlan`, `chDropFloor`): the floors that stay keep their rooms, and only what must move down is moved. On houses under 27 ft wide there is often no room for bedrooms beside the hall, so more is redrawn. Check: `node bench/floors.js <0-1>`.
- **The front in a photo** (`photoFrOf`, `photoFront`): the front is split into small squares and each is sorted as wall, glass, roof, sky or planting. It gives the wall color, a band of flat roof, wood or other panels, and boxes that stand out. They are saved as `S.so.fr` and drawn by `frontOf()` in every view. Windows never move for a panel; panel edges move instead.
- **Best guess always applied:** when the reader is unsure of the style, ARLO still uses the likeliest one and says it is a guess. "A newer suburban house" has no style note; it uses the farmhouse with a front gable, a 0.67 roof slope and a small entry porch (typical values, no source).
- **Flat-roofed house, flat-roofed garage.**
- **Test photos** are ordinary houses from Pexels, not landmarks (owner's request). They are not in the repo.
- **Drawings:** one page that scrolls, one scale for each drawing type, no separate stair section. The people are traced from public domain (CC0) silhouettes at freesvg.org; the page names are in the comment above `MAN`.
- **Logo:** goes to the start page and asks first.
- **The shape of the house in a photo** (`photoForm`, `photoShape`): gables, garage doors and long level edges are found by their outlines. A garage door gives the scale (16 ft for two cars). From that come: several front gables (`S.so.gbs`; the wall under each steps forward 2 ft, only upstairs over a door), a garage wing in front of the house under its own steep gable (`gf`, `gp`), an upper story that hangs over the one below on modern houses, a one-story gabled house, the width, and the color of the garage door. Looks never change the plan; width, floors and garage only change to a plan with an empty `planBad()`.
- **Roof run** (`runOf`): newer suburban houses get a side-gabled roof up to 21 ft deep each way (trusses, typical value, no source); the others stay at 17 ft.
- **Self-check time limit** (`selfFix`) is 45 s, not 20: on a busy computer it used to stop before it found the clean plan (50 x 59 ft lot). Run the checks that open several browsers (`all.sh`, `cook.sh`, `mass.sh`, `photo.js`, `looks.js`) one at a time.

### Ranches and trimmed photos (25 December 2026)
- **`ranchPlan`**: a third one-story layout beside `centerPlan` and `sidePlan`, from `vault/Layouts/Ranch linear plan.md`. For houses 42 ft wide or more and 24 to 31.5 ft deep: bedrooms on both sides of one hall at the left end, entry and living room toward the street, mudroom (with its door in the rear wall, `CRD`), kitchen and dining behind. `massFind` asks for it (29 ft deep) when a one-story house is to be 44 ft or wider. Test: `node bench/ranch.js` (21 houses, must be clean).
- **`photoTrim`**, the one-story rule, the no-garage rule and the painted-wall rule are described in `tools/photo/README.md`.
- A photographed house with a side roof stays side-gabled, and may be up to 42 ft deep under one roof.

### A garage under the second floor (25 December 2026)
- **Plan:** `centerMulti0(W, D, floors, notes, 1)` lays out the first floor around the garage: it takes the front right corner (20 to 24 ft deep, 12 to 24.5 ft wide), stair and entry stand to its left, the living room and kitchen look onto the rear yard, and the hall has a door into it. Upper floors are the usual centre-hall ones. Two or three stories, 26 to 37 ft wide; wider than that the rooms above the garage get too wide.
- **How to get one:** a photo of such a house, "put the garage under the second floor" in the chat, or the garage menu. An alley lot keeps its garage at the back when the wish comes from a photo; the chat overrules that.
- `massFind` gives up at once on a size the garage plan does not fit (`IG_ONLY`), which made the search about ten times faster.
- **Model and drawings:** `garRoom` and `garOp` are the one rule for the garage room and its door. The garage floor is a slab at the level of the drive, with its own foundation wall and footing, and a 3 ft landing and steps up to the hall door. The door is a real opening in the front wall. Plans show the opening and the track overhead; the site plan shows the drive.
- **Gable over the garage** (`ov` in `S.so.gbs`): a gable that stands over the garage door in the photo is as wide as the garage in the model. It stands forward 1.5 ft, upstairs only.
- **Sides:** when the garage is on the left in the photo, everything over it (wood box, balcony, chimney) changes sides with it.
- A garage door outline scoring 2.05 or more counts even when the network is only 12 to 30% sure there is a garage (was 2.2). Checked on 111 photos: one house changed, correctly.
- `stairCut` measured headroom to the lowest corner of the flight above; it now measures straight up from each step. Three-story houses had never gone through that check.
- Check with `node bench/garage.js` (25 houses) after planner changes.
- Open: a one-story garage wing under a steep gable that touches the house can still be read as a garage under it (Pexels 4682073); a wide window over a garage can be read as a balcony (10827220). Three houses with the garage under them still get it beside them (12700439, 4469137, 8583592).

### Parts, 250 photos, and houses that look like the photo (26 December 2026, latest)
- **Owner's review:** "Almost none of the houses … look like the inspo image." Judge the photo feature by eye, photo beside house from the street, not by the score alone.
- **Smaller parts** (`xtOf`, between the `XTRA` markers): gable vents and truss, stone or brick base, arched windows, fanlight, narrow roof between floors, flower boxes, balcony rails, awnings, diamond panes, lanterns, skylights, solar panels, cupola, pergola, carport, picket fence; roofs: barn, mansard, single slope; portico and two-story porch. One list of solids feeds the fixed view, the orbit model and Rhino. Kept in `S.so.xt`, `rf`, `ped`; chat in `xtCmd` and `XTL`; buttons on the photo card (`PT2`, likely ones first).
- They change the look only. Check with `node bench/parts.js` (32 houses, every part on and off).
- **Several front gables** share the front (`gablesRaw`): they are narrowed to fit instead of dropping all but one.
- **Siding was drawn 20% too dark** in the orbit view (the shadow under each board was inverted). Fixed; siding and stucco of one color now match.
- After a photo the orbit view opens from the street, like the photo.
- Reader changes and scores: `tools/photo/README.md`.
- Open: corner towers from photos.

### Garages, roof shape and gables (26 December 2026, latest)
- **Garage on the left** (`S.fx`): the lot frame is turned round, so the plan is laid out as before with the garage at the high end of x, and everything shown or exported is turned back (`outX`, `flipSVG`, `turned`). The chat swaps left and right (`inLR`, `outLR`). A photo sets it, or "put the garage on the left", or "flip the house".
- **Garage doors** (`st.gd`: 1 one wide, 2 two single, 3 a wide and a single one for three cars; `gdIv` is the one rule): from the photo, or "three-car garage", "two garage doors" in the chat. One garage per house, whatever the photo shows.
- **Roof, gables, floors:** the closer look and its scores are in `tools/photo/README.md`. The owner asked for 90% in every category but wall color. Held out it is at 56 to 83%, and the tests say this method tops out near 80% on roofs and gables. Don't report the tuned column as the result.
- **Questions on the photo card** (`.unsure`): only for what the reader is not sure of. Its buttons, and the floor buttons, now also follow an Undo.
- **Roof height from the photo** (`photoRise`, `roofRise`): the roof is as steep as it looks against the walls. **Height limit:** Chicago, Evanston and Naperville measure pitched roofs to the middle between eave and ridge (`mid` in the town preset, `o.h` against `o.top` in `calc`); every other town is held to the ridge until its code is checked.
- The owner chose to skip an online vision model. Two more ways to read roofs better in the browser were tested without gain (`tools/photo/README.md`).
- Open: A-frames, barns seen from afar, steep views from below, hip roofs read as side gables. A house read wrong can be set right with one tap.

### Furniture, powder rooms, double height, and a chat that keeps the house (26 December 2026, latest)
The owner's new rules (don't undo them):
- **36. The first-floor bath is a powder room** when the house has two floors or more, unless the chat asks for a full one (`powder`, `PL.fb`, `fullBath`).
- **37. Furniture must fit.** Every bedroom needs a wall for a bed clear of the windows, every bath room for its fixtures. A room that fails leads to a rule for all houses (`vault/Spaces/Furniture.md`), never a fix for one. `furnOf` places the pieces, `roomFit` scores a room, `doorFit` and `livable` mend it.
- **38. No chat request breaks the house or swaps it for another one.** `chGuard` runs round every request: it compares the plan before and after, tries again with the outside walls and the untouched floors held (`keepFloors`, `PL.fk`), and otherwise changes nothing and says why. It also keeps an earlier double height or balcony. `bench/chat.js` checks it after every request.
- **39. A double-height room keeps the plan** and only opens the floor above it (`voidMake`, op `void`; the room above is "Open to below"). ARLO offers it when the second floor has room to spare (`voidOffer`).
- **40. The chat starts fresh on every lot** (`chFresh`), and undo never reaches into the house before.

Also new: furniture in the plans and sheets ("hide the furniture"), balconies and porch decks in the plans (`outAt`), garage door glass on or off (`garwin`), people 5 ft 6 in tall and orange, the start page animation drawn with WebGL2 where there is one.
- Open: extra bedrooms on lots 25 to 33 ft wide can still come out too small for a queen; the chat says so. The furniture is not in the 3D model.

### Houses of more than one volume (27 December 2026, latest)
- **Two shapes:** an L (a wing of one or all floors toward the street, `k:'front'`) and a main house with a one-story side wing (`k:'side'`). Each wing has its own width, depth, height and roof and real rooms: a front wing makes the front room larger, a side wing adds an office or family room.
- **How:** the main plan is laid out as before in its rectangle; wings stand outside it. `PL.vol` is what was asked for, `PL.vx` where the wings stand (plan feet, x below 0 or past `PL.w`, y past `PL.d`). `volAdd` builds the rooms, `volsOf` is the one geometry for the fixed view, the orbit model, Rhino and the drawings. All between the `VOL` markers.
- **`volFind`** tries sizes, sides, a mirrored plan and a narrower main house, and keeps a wing only when `planBad()` is empty and yards, floor area, coverage and height hold. The garage never changes for it. No wing leaves the house untouched.
- **From a photo** (`photoShape` `vf`, `vs`; `volPlan`): a front gable toward one end becomes a front wing, a clearly lower stretch at one or both ends side wings. On the 250 labeled photos about 59 give a front wing.
- **Side wings in a photo** (`photoWings`): seen in the network's map (columns much lower than the rest, on the box before `photoTrim` cuts it, which used to cut off the house's own wings) and in the outline against the sky (`skl` in `photoForm`: a level middle that drops in one step to a level lower end). A wing ends inside the picture; a neighbor runs on past its edge. `truth.json` has the wings of the two-story houses (`wings`, `wings_open`), and `score.js` prints them: 6 of 15 found, none where there is none. The limits were chosen on these same photos, so expect fewer on new ones. Missed: low parts wider than half the front, wings behind trees, slanted views.
- **Chat and photo card:** "make it L-shaped", "add a side wing", "remove the side wing". A flip, a new width or another floor lays the wings out again; a request that leaves no place for one is refused.
- **A wing on each side:** `volFind` keeps a side wing on the other side. With the garage beside the house only the far side is free; with a rear garage (drive past the wing) or none both are. Chat: "add wings on both sides", "remove the left wing". `volOff(k, s)` takes one off and keeps the other.
- **An L from a photo on a house over 36 ft wide** goes on a center hall first (`volWide`), which keeps the house up to 40 ft wide. Before, it shrank to 29 to 34 ft because the side-hall plan makes rooms that are too long above about 38 ft.
- Wings get shutters by the same rule as the main front.
- `score.js` now opens a photo the way an upload is opened (`createImageBitmap`); the two gave different readings on one photo.
- Not combined with a wing: two roof heights, corner tower, projecting bay on the front wing, half-timbering, façade materials from a photo (front wing only).
- On the 32 benchmark houses all 16 front wings are built and 4 of 16 side wings (a wing on each side: 3 of 8 more houses with a rear garage or none); the rest have no room beside the garage and yards, or no plan that keeps the rules.
- Check: `node bench/volumes.js <0-7>`. Typical sizes: `vault/Layouts/Wings.md`.
- Taking the last wing off returns to the size the house had when a fresh search would break a rule (`pw`, `pd` in `b4`).
- Open: side wings on more lots, porches beside a front wing, wings on narrow houses with the garage beside them, windows lined up with the photo.

### A second network for photos (29 December 2026, latest)
- **`photo-eye.js`** (30 MB, about 22 MB as sent): a vision transformer that runs in the browser and is loaded only when a photo is uploaded. Photos still never leave the browser. Without the file ARLO reads with the small network inside `index.html`. How it was made and scored: `tools/photo/README.md`; scripts and labels in `tools/photo/train/eye/`.
- **What the finished house shows** is scored now too: `node bench/finished.js held`. The old score stopped before the plan was fitted and missed gables of wings and garages.
- **Garage:** no garage in the photo now moves it behind the house also on modern houses, and also when no other width works (the plan stays, only the garage moves). A garage that matches the photo stays when the house gets narrower.
- **Garage roof** (`st.gr` 's', `b.rs`): its ridge along the street when the photo's garage shows no gable. `gabFit` compares the street gables of the finished house with the photo.
- **One-story houses from a photo without a known width** are tried as long, shallow ones (`long` in `massFind`).
- **Single-slope roof** (`st.sh`): high on the left or right, from the photo's skyline (`skyUp`) or the chat ("shed roof high on the right").
- Open: hip against side-gabled roofs, A-frames, single slopes next to flat roofs; modern houses of several boxes at different depths.

### The building codes (28 December 2026)
- **Read:** the whole 2021 International Building Code (the owner's PDF, all 833 pages; the PDF and its text stay out of the repo) and the free web edition of the 2021 International Residential Code (chapter 3 from R302 to R326, chosen sections of chapters 4 to 6 and 8 to 10). Notes: `vault/Sources/International Building Code 2021.md`, `International Residential Code 2021.md`, `vault/Code/Apartment building code basics.md`.
- **Which one counts:** houses, duplexes and row houses follow the IRC, buildings of three units or more the IBC. Chicago has its own code, with its own table of windows near the lot line (chicago.gov); its numbers were not found.
- **Side yards** (`calc`, `sideNeed`): when both side yards would be under 3 ft, the house moves so that the side whose windows light a room gets 3 ft. A share of the lot width is no longer rounded down. Where zoning asks for no side yard, lots of 24 ft or more start with 3 ft; narrower ones stay row houses.
- **Notes under the model:** side windows nearer than 3 ft to the line, or over 25% of the wall from 3 to 5 ft.
- **Eaves** stop 2 ft short of the lot line (`S._ov`, applied in `stOf`), the same all round.
- **Roofing by slope** (`matFor`): below 2:12 (tile 2½:12) the roof is standing seam metal.
- **Apartment buildings** (`mfCode`): construction, exit stairs, elevator, accessible parking, and the side yard that side windows need.
- Check: `node bench/code.js` (54 lots).
- **Party walls** (`partyWins`, `S._pb`): a row house on the lot line has no side windows, in the plan and on the house alike; they come back where the wall stands 3 ft clear. The dining room gets its light through the opening to the living room (R303.2, or electric light and mechanical air by R303.1).
- Open: lots 14 ft wide or less get a shotgun plan with a bath that does not fit. Loads and spans are not checked.

### Dormers and modern houses (28 December 2026)
- **Dormers of a story and a half**: the front face carries the window itself, flush with its trim; the gap to the wall behind is part of the room (`xtOf` returns the shift as `out.dw`, `buildOBJ` moves the window by it). The roof between dormers runs on below the sills. The board under the eave no longer crosses the glass.
- **Street gables on such a house** (`halfGables`) take in two windows where they can, so they no longer shrink to the size of a dormer. When the first gable leaves no room for the next one, they are placed in another order or narrower.
- **Overhanging flat roofs from a photo** (`photoOver`): under the skyline the network sees roof on nearly every column, at least a tenth of the height deep. Gives the thickness and color of the edge and a wooden underside. Sets `slab` and `over`. The limits were chosen on the same photos.
- **Modern houses from a photo** stand 1.2 ft above the ground instead of 3, and their trim takes the wall color. In the modern style the front door is a flush leaf with a narrow light, and the hood over it is a thin level plate, left out where a floor or canopy already covers the door.
- **Balconies**: the network's own answer counts from 0.5 up (all 9 such photos have one, almost all of them photos it was trained on). Not on a house with a full porch. **Glass railing** (`st.rail` `g`, group `balcony_glass`): on modern houses from a photo, or "glass railing" in the chat.
- `score.js` judges the house before it is resized, often on a 20 ft front, where two gables of a half story do not fit. Look at the finished house too.
- Open: houses turned to the camera or with blocks far back still come out as one main box, window shapes from the photo, one-story modern houses read as two stories.

### A story and a half, and flat-roofed houses of several blocks (28 December 2026)
- **Story and a half** (`xt.half`, `halfOf`): the eaves really come down now. `halfDrop` finds how far (up to 5 ft) the plan allows: 7 ft of headroom over half of every room and at least 70 sf of it, 6 ft 8 in over halls, stairs and the middle of a bath, 6.9 ft over doors except closet doors. `b.kn` is that drop, `b.hf` the full wall height, `b.h` the eave. Windows of the top floor stand in dormers or in low street gables (`halfGables`: a gable starts at the ceiling below and is raised only as far as the windows need). `kRoof` cuts the openings out of the roof. A plan too deep for it (drop 0) keeps full walls with a roof band.
- **Read from a photo** (`lowEave`, `photoLow`): how much of the house is roof, how low its edge comes and how tall the roof is next to the wall. 10 of 13 labeled houses found. The 12 others it also draws that way are mostly houses that look like it (106399, 164558, 5502221). The limits were chosen on these same photos.
- **Taller block** (`xt.up`, `upOn`): part of a flat-roofed front stands 2 ft forward over its full height (only the upper floors over a door) and rises 1.5 to 4 ft above the rest, in its own material. **Canopy slab** (`xt.can`): a deep slab at the first ceiling on a wall or posts. Both are also in the chat and never change the plan.
- **Read from a photo** (`photoBlocks`): the skyline of a modern house is cut into level stretches. They give the taller block, one-story side wings, the canopy and the width of the tall part. Side wings: 8 of 15 found (6 before), none where there is none.
- The score counts gables as drawn before the massing changes. Half-story houses often get dormers where a wide gable does not clear the windows, so front gables went from 93% to 90% (tuned) and 65% to 60% (held out).
- Open: blocks set far back or turned, curved fronts, thin roof edges on every block, wings on modern houses seen at an angle, upper blocks with a roof terrace.

### Center hall, half-story roof, brick first floor, board and batten (27 December 2026)
- **Center hall** (`centerHall`, `PL.cd`, `doorFind`): the front door in the middle, stair and hall behind it, rooms on both sides. From a photo (`photoDoor`) or "center hall" / "put the front door in the middle". Kept only when no rule breaks. Bungalows have a side door by style, so the chat says no there. Check with `node bench/center.js`.
- **Two-story portico** (`xt.giant`) and **half-story roof** (`xt.half`: the roof comes down over the top floor, with a dormer at every upper window). The rooms never change. From a photo (`photoEave`), the photo card or the chat ("story and a half"). "A-frame" uses it too on two floors.
- **Brick or stone first floor** (`xt.lo`, color `cL`): a thin layer on the front and 2 ft round the corners, siding above. "Brick on the first floor", "siding on the second floor". On an all-brick house the floors above become siding, and taking it off brings the brick back (`xt.lw`). Not read from photos (see `tools/photo/README.md`).
- **Board and batten** (`st.bb`, material `batten`): chat and photo card. The boards are a surface pattern in both views; Rhino gets a flat wall.
- **From the photo without asking:** shutters, metal roof, truss, arched windows, flower boxes, pergola and a red front door (`seenLook`, `doorCol`), only where this house has a place for them.
- **Framed upper floor** (`xt.frm`): a 2 ft deep frame round about 60% of the top floor, ending between two windows, so a flat-roofed house reads as stacked volumes. The plan and windows don't change. A photo of a modern house with a flat roof sets it unless the front already has parts in other materials, a balcony or two heights; chat: "framed upper floor", "stacked volumes". Modern walls in a wood color are boards now, not panels, and the garage has the walls of the house.
- The garage of a brick house with siding above now follows the walls.
- Open: modern houses with parts of different heights and depths, fronts in two materials side by side.

### Describe, then see the house (29 December 2026, latest)
The user's design: pick a site, describe the house in words and photos, then the house and its plans are revealed on one screen with one chat. Spec and plan: `docs/superpowers/specs/2026-12-29-describe-and-reveal-design.md`, `docs/superpowers/plans/2026-12-29-describe-and-reveal.md`. It replaces the floor plan tab, "Generate mass" and "Back to floor plans".
- The plan enlarges when clicked and the house takes its place in the row; the view never changes by itself. Esc or a click on the house brings it back.
- What is asked for and does not fit is said, with the reason. Never claim something the house does not show (`briefCheck` looks at the plan itself).
- A new description replaces the house and its changes, so it asks first when there are changes.
- With a photo and words, the photo sets the look and the massing, and the words win where they differ.
- Phones: house, plans, chat; the message box stays at the bottom and the newest answer stands above it.
- The test descriptions in `tools/bench/brief.json` were written by Claude, not by people. Real ones will be read less well: collect them and add them there.
- **Garages by default (user request, 29 December):** every described house gets a garage unless the person says no. `brCanGar` asks for an alley, 18 ft of house width beside a driveway, or 24 ft beside an attached garage; `brRear` caps the depth of a house with a garage behind it (34 ft kept at the back). The answer always names the garage, or says why there is none. `brief.js` checks this on every case. Row house and brownstone styles only go without one on narrow lots (`garType`).
- **The search tries sizes that work first.** Measured on 640 cases: 28 to 32 by 34 to 48 ft on two floors, 24 to 30 by 46 to 62 ft on one. A try with n floors must use a reference plan with n floors: one with another count was the main cause of failures and of 10 to 25 s waits. Three floors come from `massFind`, planned in a neutral style when the named style finds nothing, and the style goes back on after.
- **Pantries:** the planner used to drop every pantry. `pantry` (in `livable`) cuts a 12 to 25 sf corner from the kitchen or a room beside it, with its door in the kitchen, only when no rule breaks and the kitchen keeps its fixtures. It works for descriptions and the chat.
- **Labels while typing:** `briefHear` lists what has been read under the text box (`#dhear`); what ARLO does not draw is struck through. Nothing is planned until Show my house.
- **What ARLO can't do is said in three ways:** things it does not draw (`CAN`), things with a reason of their own (a duplex, energy, finishes), and words it does not know. People telling about themselves ("single mom", "we bike everywhere") are not answered as requests.
- Weak spots: a one-story house with an attached garage loses its family room on some lots; 2 bedrooms in 1,200 sf on two floors comes out at 1,670 sf; the smallest two-story house with 3 bedrooms is about 1,800 sf on most lots; lots of 36 ft or less without an alley get no garage; a few three-floor or very narrow cases still take 5 to 10 s.

## Test rounds with agents (29 Dec 2026)
Three agents talk to the site as visitors: rooms and general changes, the outside with long chats and questions, and the Describe page. Every fault becomes a rule (never a single case) and a check in `tools/bench/talk.js`, `chat.js`, `brief.json` or `house.js`.
- Round 1: about two of three chat answers were right (60% for the outside and long chats, 54 of 107 on Describe). Causes fixed: questions carried out as orders, claims without an effect, parts of a combined request dropped, "put it back" read as a move, colors lost with a new style, described greystones refusing every change (`flatHome`), and about 60 wordings the description reader did not know (`brNorm`).
- Left on purpose: decks on the roof, balconies at the back and split levels are answered honestly, not drawn. Bedrooms stay upstairs in houses of two floors or more.
- Before round 2 (user request: "find popular styles and features the site doesn't have, then add them"): ten styles from surveys (`vault/Sources/House style popularity surveys.md`): modern farmhouse, mid-century modern, contemporary, French country, barndominium, Italianate, Pueblo Revival, mountain house, traditional suburban, Dutch Colonial. Parts: covered or screened back porch, covered patio, sunroom, wraparound porch, eave brackets, vigas. "Farmhouse" now means the modern one; "old farmhouse" the I-house. The sizes in the new notes are typical values, not sourced ones. The sunroom is a glass porch, not a room: it does not count in the area.
- Round 2 (harder wording on purpose): 46% of 268 room messages fully right, 63% of 248 outside messages, 80 of 155 descriptions. No rule breaks or page errors. Causes fixed: one word taking over a sentence ("trade" → traditional, "green" corrected to "greek", "french doors" → French country), numbers read as "that many more", "it/them/one of them" losing its subject, claims that the plan did not bear out (mudroom and powder room come back: `Removed` is now checked), rooms that lost their own names when two were of one kind (this made plans with a craft room and a workshop fail as "leftover"), deeper eaves turning a gable into a hip, a style's own parts staying after a style change, a photo overruling a style that was named, default garages blocking a wraparound porch or carport, size limits and ranges, and refusals without the real reason.
- Styles added in round 2: Greek Revival, coastal shingle, Hill Country, Scandinavian. Better drawn: contemporary has one sloping roof, Dutch Colonial a lower barn roof, and newer styles keep their gable on deeper houses (`rafter_run_ft`).
- Answered honestly, not drawn: rooms over a garage beside the house, side-entry garages, breezeways, lofts, nooks, a second unit, inside double doors, single fixtures, corner windows, two materials side by side. Still weak: 1 bedroom on a 25 ft lot comes out with 3; some requests on tight plans take 5 to 11 s.
- Round 3 (everyday and hard wording): rooms 50% of 152 everyday and 25% of 113 hard messages right, outside 65% of 141 and 30% of 113, Describe 31 of 60 and 28 of 66. No page errors on Describe or outside, one in the rooms chat ("make the playroom bigger" after renaming a library, fixed). Causes fixed: the description reader did not know negations ("can't stand", "no black windows"), corrections, people counts, two colors, porch parts, garage side or house width (`brWords` rewrites the words before `brNorm`); room requests in everyday words (`ear3` rules in `chEar`); extra rooms left in the program after a refused request; the search was timed by the clock, so the same words gave different houses (`clk()` now counts tries).
- Added in round 3: `NEAR` (styles ARLO does not have name the nearest one it has: Tuscan, log cabin, storybook, Acadian and others), one-car garage (`so.gc`), shingle siding (`bb: 2`, `shingle_walls` in a style note), 1 or 3 dormers (`so.dn`), pergola, more colors, rows in the answer for width, laundry floor, kitchen island and garage side. Flat garage roofs take the material of the house roof. On phones the answer sits in two lines over the chips.
- Weak points fixed before round 4: a studio gives one bedroom on a 25 ft lot; Hill Country and barndominium keep a gable on wide houses (`rafter_run_ft: 30`, typical); Greek Revival has a temple front (`parts: [giant-2]`: columns across the house under its own gable, one-story houses keep the porch); Dutch Colonial has a narrow roof between the floors; a side porch stops at a garage on that side (`sideOf`) and the front door of a Charleston house has its own steps. Split levels, A-frames, saltboxes and log walls are answered honestly, not drawn.
- Round 4 (everyday and hard wording, before the fixes): rooms 61% and 23% right, outside 80% and 35%, Describe 34 of 60 and 33 of 60. No page errors and no broken plan rules.
- Added in round 4: `ear4` (rooms) and `ear5` (outside; asked first) with `NEAR` for Federal, saltbox and Cape Dutch; `brTurn` in the description (other languages, typos, "rather X than Y", "3, 4 if there's room"); a one-floor house of about 1,200 sf for one or two people; colors swapped by name ("I don't like the yellow, make it red"), one shade lighter, columns (`cCl`) and the tower roof (`cV`) in their own color; a side porch from the chat and the description; arched windows, dormers and chimneys answered honestly. A back door for a deck or sunroom moves alone (`rearDoor`), without a new plan. Of two offices nobody asked for one is called a study (`briefDen`, the name only).
- A request that would lay out the whole house again waits for "do it anyway" (`FARQ`), and is refused when a main room would go or the plan would be poor (`poor`).
- Still not drawn, and said so: A-frames, log walls, rooms over a garage beside the house, three-car garages on ordinary lots. A primary suite on the first floor of a two-story house is against the owner's rule 'no bedrooms on the first floor' (asked; no answer yet).
- Added after round 4 (30 December 2026): basements (`PL.bsm`, own plan and section), roof decks (`PL.rdk`), balconies at the back, arched doors and windows, glass from floor to ceiling, metal siding, and **split levels** (`splitSide`, `splitFind`, `splitUp`; `PL.vol` with `sp:1`; see `vault/Layouts/Wings.md`). A split level needs about 43 ft between the side yards; taking it off gives back the house it was made from.
- Styles have more character: color sets by lot (`palettes`), three fronts each for Modern infill and Contemporary (`schemes`; "show me another version"), front doors, porch posts, garage doors and chimney tops by style, and 12 new façade parts in `XTL`. Sources and what is only typical: `vault/Sources/Style character research.md`.
- Partitions inside wings are drawn now in plan, model and sections (they were clipped to the main box), and wings have foundations in the sections.

### Round 5 (30 December 2026)
Three testers: rooms in the chat, the outside in the chat, the Describe page. Their failures were replayed after the fixes; the messages worth keeping are in `tools/bench/talk.js` ("round 5") and the last 24 cases of `tools/bench/brief.json`.
- **Rooms over the garage:** `garUp(B)` runs after the plan. It keeps every room, tries up to about 26 sizes, and leaves the garage beside the house when none works. `PL.gup` marks ARLO's own choice, `PL.nup` a wish against it. When something asked for does not fit with it (double front doors, for example) `briefFinish` tries the garage beside the house. A photo's garage is read from the photo.
- **Chat:** two more layers read a message first: `ear8` (the outside: taking things off in other words, colors and fronts of a style, "put it back but…", "everything except…") and `ear7` (rooms: sizes, turning rooms into others, taking them out). An `Office` over 240 sf is stored as a flex room with the name Office.
- **Describe:** `brTurn0` runs before everything else: a no in other words, a home they live in now, street and school names, two kinds of house ("ranch or split level"), family sizes, short forms. A balcony or roof deck gives the house a second floor. A roof deck may add an office upstairs, which brings the hall to the stair.
- **Speed:** `roomFit` remembers its answers (`FITMEM`), keyed by the exact rooms, doors and windows nearby.
- **Phones:** the drawings button sits beside the logo, the house fits between the bar and the message box on short screens, "Read all" brings the answer to the top.
- **Still not drawn, and said so:** a bedroom or bath in the basement, a dining nook, an outdoor kitchen, tall glass only at the back, the material of the front steps, a roof deck's glass railing.

### Round 6 (30 December 2026)
Three testers again: rooms in the chat, the outside in the chat, the Describe page. The messages worth keeping are in `tools/bench/talk.js` ("round 6") and the last 11 cases of `tools/bench/brief.json`.
- **One change taken back:** "go back to the original walls", "I take back the red", "undo just the shutters" (`ear10`: `e10Undo`, `e10Drop`). The later changes are played again without that one, and the history stays right.
- **A wish that changes nothing says why** (`soWhy`) and is not stored.
- **Styles:** corner boards, garage trellises and heads, arcades, long canopies and gable skins (`cbd`, `gpr`, `entb`, `arcd`, `ebw`, `S.so.gsh`), chosen by style. Their sizes are typical, not measured.
- **Describe reads** other people's homes, corrections, people for each bedroom, where a room should be, and some German, French and Portuguese (`brTurn1`).
- **Describe plans:** an office asked for on the first floor stands upstairs when the first floor has no room (`briefBuild`); "no family room" on a narrow lot keeps the bedrooms and makes the room a study (`briefBuild3`); rooms nobody asked for take the uses still missing (`brUse`). "Narrow" is held on three floors too.
- **Speed:** `runLen`, `big`, `sum` and `fmt` are about a quarter faster with the same results. Plans must still be drawn while they are only tried: leaving that out changed one of the houses.
- **Open:** three floors on narrow lots take 15 to 30 seconds; a bedroom in the basement and a dining nook are still not drawn; "bigger kitchen" after taking out the dining room adds little.

### Primary suite on the first floor (30 December 2026)
- Only when asked for, in the description or the chat ("primary suite on the first floor"). The other bedrooms stay upstairs, and a house nobody asked this of never has a bedroom below.
- `PL.sd` marks it. `suiteFind` tries widths and depths; `centerMulti0(…, 2)` puts the bedroom in the front corner where a built-in garage would stand, with the bath and walk-in closet behind it and the living room at the back beside the kitchen. The garage then stands beside or behind the house.
- It compares a few plans that break no rule and prefers one whose primary bedroom is not much smaller than the bedrooms upstairs. "Back upstairs" is the same search with `off`.
- It takes a front of about 27 ft. On narrower houses the answer gives the width as the reason.
- The rule in `tools/bench/rules.js` allows exactly one primary bedroom there, and only with the mark. Check with `node bench/suite.js <0-2>/3`.

### More styles (30 December 2026)
- **Seven new notes:** English cottage, Mediterranean, Acadian, Lowcountry house, Georgian and Federal, Folk Victorian, Minimal Traditional. The research behind them came mostly from search extracts, so most numbers are typical and each note says so. Their words are in `STAL`, shared by the chat and the description.
- **Barn roofs on two floors** (`st.bq`, set in `stOf`): the steep part comes down over the upper floor with one long dormer at the street, instead of a barn roof on top of two full floors. It is the story and a half's geometry; walls, rooms and windows stay. One-floor houses, fronts with two heights and row houses keep the old barn roof.
- **A story and a half on one floor** keeps the dormers of its style.
- **Reworked styles:** Cape Cod, Queen Anne (hip roof, tower, front gable, wraparound porch), Spanish (gables, tile, arches below), Prairie, Pueblo (spouts), Ranch, Mid-century, Coastal, Italianate (cupola), Dogtrot, Dutch Colonial. Same plans and window places as before.
- **New in style notes:** `tower`, `arch-f` and `spout` in `parts`.
- A style's own side chimney makes way for a wraparound porch someone asks for.
- **Five more notes after that:** Transitional, Streamline Moderne (art deco), Log cabin, Mission Revival, Second Empire. New parts: `logs` (round courses on all sides, clear of every opening), `mgab` (curved gable), `spdl` (speed lines), `plate`; mansards have caps over their windows and can have brackets (`brk`).
- **Color sets name the right material:** Workers cottage, Tudor, Foursquare, Prairie and Colonial Revival have a front for each color set. Asked-for colors take the front they belong to (`by` in `styChar`), except on modern styles.
- A lowered roof is a shell with room under it, no longer solid in the sections.
- **Left out for lack of evidence:** Japanese house (a draft exists), Monterey, Gothic Revival, Googie. Rounded corners for Streamline are not drawn.
- **Not done:** the open passage of the dogtrot, a bay beside the stacked porches of a three-decker, the English cottage's front chimney and sweeping entry gable.
- **Question for the owner:** should plain "cottage" mean the English cottage instead of the Chicago worker's cottage?

### Round 7 (31 December 2026)
Three testers: rooms in the chat (`ear11`), the outside in the chat (`ear12`), the Describe page (`brTurn2`). The conversations worth keeping are in `tools/bench/talk.js` ("round 7"), the descriptions are the last 22 cases of `brief.json` (they also check what the answer says: `say`, `unsay`).
- Primary suite, guests or a parent downstairs, spelling slips in style names, "no dining room", "study downstairs", stone or siding on part of the front, two-story and wraparound porches are read in many more wordings.
- A bigger or smaller house, or another garage, keeps its rooms where any size nearby allows it (`roomsKeep`). "Remove the attached garage" used to add one.
- A wraparound porch goes with a corner tower, and looks like one porch in the fixed view. Iron cresting (`xt.crst`), a glass door to the yard when asked for (`PL.yd`).
- More character: Folk Victorian has three fronts, Second Empire its cresting, Moderne its speed lines on two fronts. Walls asked for in words pick a front made for them.
- Phones: labels in one row that slides, a 44 px answer line, more of the house above the keyboard.
- Not done: loft, courtyard, elevator, casita, half bath of another kind; round windows, square towers, sidelights; styles modern Spanish, A-frame, Creole, desert modern, Monterey, Usonian, Japanese (most of these came on 1 January 2027, see below). A slightly smaller contemporary house can still lose its laundry and powder room (ARLO says so). A story and a half is refused on deep houses.
- Open question for the user: should plain "cottage" mean the English cottage instead of the Chicago worker's cottage?

### What round 7 left open (1 January 2027)
- **Now drawn:** lofts, elevators, walled courtyards, guest houses, round windows, square towers. In the chat, the description, the plans, the model and the drawings.
- **Six styles:** A-frame, Modern Spanish, French Creole, Monterey, Usonian, Japanese-inspired modern. New parts: `agl`, `alegs`, `hbal`, `hiro`, `eng` (see the style template). Transitional has a steeper roof, four color sets and seven fronts, one with two gables beside each other (`near` and `away`; their edges move off the windows, so they are not always the same width).
- **An A-frame keeps upright walls:** the plan is not cut by the roof. At the sides the roof runs to the ground only at the front and rear ends, with rafters between that miss the windows, and only where the side yard has room.
- **Laundry and powder room** are put back after a change that lost them (`smallKeep`), also in a corner of a loft. Rule change in `rules.js`: a laundry, bath or closet may open onto a loft, because a loft has no wall to the hall. Very small houses can still lose one; ARLO says so.
- **Speed:** the same plans as before in about half the time or less (checked plan by plan). Three floors down to two, and very large houses, are still the slowest.
- **Not in every house:** a loft or an elevator needs a place that breaks no rule; otherwise ARLO says what to try.
- **Not done:** the box window and stone door frame of Transitional, the dogtrot's passage, the bay beside a three-decker's porches, a wing on a chosen side from the description.

### Photos know the new styles and parts (1 January 2027)
Asked for by the owner. The eye was trained further (`tools/photo/README.md`): it names all 54 styles and 16 parts, the card says which parts it sees, and ten of them go on the house by themselves.
- Held-out photos: first style right on 73% (was 69%), among the three offered on 94% (was 86%); roof on the finished house 64% (was 59%); floors, garage and gables within one or two photos of before.
- A part brings what it stands on (brackets a deeper eave, a wraparound porch a full front porch); before, these were dropped without a word.
- The A-frame style and its roof always go together.
- New checks: `bench/elements.js` (every style and part reaches the house), `bench/names.sh` (names that do not exist; found two crashes in the chat and the primary suite search). `bench/parts.js` now measures the real window glass.
- Still weak: barn roofs, tall modern gables read as A-frames, walls in shade read too dark. Glass gables, round windows, square towers, courtyards, low decks and slats are not read from photos.

### Saved versions, US lots, summary and cost (1 January 2027)
Asked for by the owner, built by four agents and merged. Replaces "Nominatim and Photon limited to Illinois" above.
- Versions: name, keep, compare and open houses; a link carries the design (`#h=`), lot included, no photos. Checks: `bench/versions.js`.
- Lots anywhere in the US: without lot lines the person clicks the lot and sets width, depth and street side. Outside the preset cities the zoning is "Other US town", round values with no source, labeled assumed. Live services were never called from the build container. Checks: `bench/lots.js`.
- Summary: one letter page, each limit pass or fail, measured on the model. Checks: `bench/summary.js`.
- Cost: single family shows a range without land (`vault/Sources/Construction cost.md`; figures read from search results only, the source pages need a look). Multifamily still uses unsourced city rates with land.
- A front bay or gable no longer stands past the front setback.
- Open: a 60 ft Naperville lot gets a one-car garage where the preset asks two (owner to decide); a roof deck's stair house passes the Chicago height; height reads low on slopes; the chat's coverage answer counts the main box only.

## Renderings (1 January 2027)
The user asked for photorealistic renderings of the home on the site, in the Drawings tab, with a good HDRI chosen for them.
- `RENDER` markers in `index.html`: path tracer over the `buildOBJ()` model, mounted under the drawing sheets. Views: street, corner, above. Light: day, golden hour, dusk.
- `hdri.js` from CC0 Poly Haven HDRIs (512 × 256, the only size reachable from this environment). The sky is therefore soft as a backdrop; a 2k or 4k HDRI would sharpen it.
- Materials are made in the shader, not photographed texture maps. Trees and grass are the weakest part.
- Neighbors appear only when the live site has loaded their footprints, as plain blocks.
- To do: run `node bench/render.js`; try it on a real graphics card and set `RN.max` (300 samples) from how long that takes; check the claude.ai artifact preview (no `hdri.js` there, so the sky is made in the shader).

## Multifamily, phase 1 (2 January 2027)
Picking Multifamily now gives the same walk as a house: site, describe, the building with its plans and chat, drawings. `MF` markers in `index.html`; `node bench/multi.js` from `tools/`.
Drawn: two-flat, three-flat, three-decker, duplex stacked or side by side; 0 to 3 bedrooms and 1 or 2 baths a home.
Open, in order:
1. Larger buildings (four or more homes, townhouse rows, courtyard, podium) have no plans; they keep the massing.
2. Not drawn: garden or basement homes, parking under the building, elevators, shops, roof decks, balconies.
3. The chat cannot change single rooms of a building.
4. To check against the code: Chicago two exits for three homes (14B-10-1006), the zoning district (RT4 assumed), porches in the rear yard, 2,000 sf of lot a home elsewhere (typical, no source).
5. Photo input for a building gives the look only, and has had no test with real photos.

## Multifamily, phase 2: apartment buildings (2 January 2027)
Shops on the ground floor and homes above, or the same building without shops, in the same walk as a house. `APT` block inside the `MF` markers; check with `node bench/apt.js` from `tools/` (and `bench/multi.js`).
Drawn: corridor buildings with two end stairs (buildable width 34 ft or more), or on a narrow lot one flat a floor over a shop with a front stair and back porch; studios, 1 and 2 bedrooms; elevator; lobby, trash, bike and utility rooms; up to five floors; surface parking off an alley. Districts from the zoning note (B3-2 or RT4 assumed in Chicago, generic elsewhere); "zoned B3-3" changes it. This replaces item 1 of phase 1 for apartment buildings; rows and courtyards are still a massing.
Open:
1. Leftover space: the building takes the width its homes need (bays of the note scaled 0.92 to 1.08), narrows or gets shallower. Below the top floor no common or storage room is over 550 sf; a home the lot does not allow leaves its span on the top floor as a common room (up to 1,000 sf), with the same windows.
2. Not drawn: parking under or inside the building, balconies, porches on corridor buildings, roof decks, three bedrooms, single-room changes in the chat, a separate mail room (it shares the lobby); a corner building has a blank side wall on the side street.
3. One floor-to-floor height (11 ft with shops, 10 without); unit walls are drawn like other walls; no windows on the side walls. One floor level, so on a sloping lot the doors need a look at the grade.
4. To check: accessibility clearances (not verified), sprinklers assumed, all district numbers against the zoning map, parking ratios. No cost is shown for these buildings.

### Apartment fronts (bay grid)
`vault/Multifamily/Facades.md` is built for apartment buildings: bays first, homes in bays, every floor of homes the same, openings of 3.25, 6.5 or 9.75 ft at sill 2.67 and head 8.0 under every style, shopfronts and the lobby on the same bay lines, a street side of a corner lot as a second front. `bench/apt.js` checks it. Not built: brick module or balconies, shop recess and set-back glass, a taller ground floor, common brick on the sides, per-style lintels, spandrels and tops, the half-landing stair window (it shares the head height). Two-flats, three-flats and duplexes are as they were.
