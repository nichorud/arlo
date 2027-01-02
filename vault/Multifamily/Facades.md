---
type: research
tags: [multifamily, research, facade]
status: rules proposed, not built; web numbers are unopened search summaries
---
# Apartment and mixed-use facades

For the agent who builds the apartment facades (`APT` code in `index.html`). See also [[Types and styles]] and [[Building code]].

## How far to trust this

Confidence line, used after numbers:

- **(extract)**: seen only in a web search summary of the linked page. The page was **not opened**; no page or section unless the summary named one. Check before quoting.
- **(vault)**: taken from another vault note, not reopened.
- **(code)**: what ARLO does now.
- **(derived)**: arithmetic on ARLO's constants or on another number here.
- **typical**: our working value, no source. **Every number with no mark is typical.**

The session's network refused chicago.gov, www.nyc.gov, dnrhistoric.illinois.gov and www.winchesterva.gov. Allow those hosts to verify. The composition method (bay grid, one sash unit) is a design judgment, not a quotation.

## 1. Why the facades look scattered

Seen in the test screenshots (1, 2 and 3 floors of homes; street elevation, orbit, corner).

1. **Each floor is packed on its own.** `aptFit` calls `aptPack` once per floor, and the mix counter `st.i` runs on from one floor to the next. The order of studios, one-beds and two-beds, and so every party wall and window, can differ floor to floor. `share=ceil(left/...)` also gives floors unequal unit counts.
2. **No module.** `aptPack` spreads leftover width continuously between `APT_MIN` and `APT_MAX` (17/23/34 to 22/30/44 ft, code).
3. **Windows follow rooms, not the front.** In `aptHome`: a living room gets one `full` window `min(8, L-3.5)` wide; a bedroom of 12 ft or more gets two 3 ft windows at 0.30 and 0.72 of its width (off center); a narrower one gets a single 4 or 5 ft window. A few inches of room width turns one window into two.
4. **Sills and sizes jump.** `winZ`: `full` starts at 0.6 ft, `egress` at about the style's sill; heads match. A living window is much taller than the bedroom window beside it.
5. **Sash widths vary.** `windowAt` splits an opening into `round(L/3.1)` lights (3.6 for some clean `full` windows), so 4, 5 and 8 ft openings give different light widths.
6. **No symmetry.** `mir` mirrors only the last unit of a run.
7. **Ground floor ignores the floors above.** In `aptFloor` the lobby is a fixed 10 or 14 ft in the middle, ground-floor homes are packed in the two leftover segments, and `aptShop` divides shop glass from the shop's own start and width. `aptExtras` puts piers only at shop-room edges.
8. **Style changes the openings.** `winZ` takes sill and head from `st.sill`, `st.wh`, `st.fc`.
9. **Blank sides and rear.** Corridor buildings get no side windows at all (`aptHome` only places windows on the end wall), so a corner building's second street wall is blank. Stairs have `win:null`. Rear storage and service rooms are blank.

## 2. Composition rules

The order matters: **bay grid first, units second, rooms third, windows last.** Units and rooms fit the grid, never the reverse.

### R1. Bay types
| Bay | Holds | Width, ft | Nominal | Opening (ganged sash) |
|---|---|---|---|---|
| S (sleep) | one bedroom | 11 to 13 | 12 | pair, 6.5 wide |
| L (live) | living room | 13.75 to 16.25 | 15 | triple, 9.75 wide |
| T (studio) | whole studio front | 17 to 22 (17.9 to 21.1 beside other types) | 19.5 | triple, 9.75 wide |

- Studio = T (17 to 22). One-bed = S + L (about 24.75 to 29.25). Two-bed = S + L + S (about 35.75 to 42.25). All fall inside `APT_MIN`/`APT_MAX` (derived).
- Bedroom at least 10.5 ft (code), so S never goes under 11.
- One-beds and two-beds may be mirrored (L+S or S+L). Bay widths are **continuous along the height**: every upper floor uses the same list.

### R2. Fitting the width
For a front of width W and `a` studios, `b` one-beds, `c` two-beds: N = 19.5a + 27b + 39c, k = W / N. Accept if 0.917 <= k <= 1.083 (studios only: 17/19.5 <= k <= 22/19.5). Bays are S=12k, L=15k, T=19.5k. Checked by script for the **front only**: at every half foot from 34 to 160 ft at least one combination fits (derived). Rear runs can be shorter than 34 ft and do have widths nothing fits: there the leftover goes to blank storage (R10).

If lot-area limits force fewer homes, **keep the full bay grid**: first use larger unit types, then give leftover whole bays to a common room or storage with that bay's normal window (as R3). Never move a window off its bay center.

Among fitting combinations, prefer in order: asked mix; symmetric (palindrome) unit list; odd number of bays (gives a center for the entry); k nearest 1.

| W | Units left to right | Bays, ft | Sum |
|---|---|---|---|
| 75 | 1-bed, studio, 1-bed | 15.3 12.2 / 19.9 / 12.2 15.3 | 74.9 (rounding) |
| 90 | 1-bed, 2-bed, 1-bed | 14.5 11.6 / 11.6 14.5 11.6 / 11.6 14.5 | 89.9 (rounding) |
| 100 | 2-bed, studio, 2-bed | 12.3 15.4 12.3 / 20.0 / 12.3 15.4 12.3 | 100.0 |

Put the rounding remainder in the middle bay.

### R3. Every upper floor is the same floor
Same unit list, party walls, room widths and windows on all floors of homes. If the home count does not divide evenly, take whole units off the **top** floor and make that span a common room or storage **with the same windows**. Never repack.

### R4. One sash unit
- One sash: 3.0 ft wide x 5.33 ft high (1.8 : 1). Openings are 1, 2 or 3 sashes: **3.25, 6.5, 9.75 ft**. Then `windowAt`'s `round(L/3.1)` gives 1, 2, 3 equal lights (derived).
- Sill **2.67 ft**, head **8.0 ft** above each floor, for every upper window in every room and every style. These are 4 and 12 brick modules of 8 in (modular brick: 3 courses = 8 in, extract, [BIA TN 10](https://gobrick.com:443/media/file/10-dimensioning-and-estimating-brick-masonry.pdf)).
- Taller than wide per sash (upper windows primarily vertical, extract, [Ogden UT code 15-39-8](https://codelibrary.amlegal.com/codes/ogdencityut/latest/ogdencity_ut/0-0-0-23826); 2 : 1 for double-hung in [La Habra CA ch. 18.09](https://ecode360.com/44600390), extract).

### R5. Window per room
| Room | Opening | Where |
|---|---|---|
| Living (L or T bay) | triple | centered in bay |
| Bedroom (S bay) | pair | centered in bay |
| Kitchen, bath at an outside side wall | single, same head; bath sill 5.0 | only on sides and rear |
| Common room, laundry, storage on the front | what the bay would have had | centered in bay |
| Stair | single, on the half landing | side or rear, one vertical column |
| Corridor end | single | center of corridor |

Checks (derived): pair is 35 sf actual (6.5 x 5.33) against 8% of a 13 x 20 bedroom = 21 sf; triple 52 sf against 35 sf for a 22 x 20 studio; ARLO's own count (`mfWinH` 4.5) also passes (29 and 44 sf). The 8% figure: IBC 1204.2 (vault [[Building code]]). Escape opening 5.7 sf, 24 in high, 20 in wide, sill 44 in max (vault, IBC 1031): a 3 x 5.33 double-hung opening about half gives roughly 6 sf; confirm with a window schedule. From memory, not checked: IBC 1015.8 asks fall protection at sills under 36 in more than 6 ft above grade.

### R6. Piers and rhythm
- Opening centered in its bay. With the bay ranges above, each side of an opening has at least 2.0 ft to the bay line, so at least 4.0 ft between neighbors (derived).
- The corner pier is therefore never under 2.0 ft.
- Upper front glass comes out near 24 to 38% of each bay at 10 ft floors (derived); a wide studio bay alone can fall just under 25%, a figure that applies to the whole facade. Codes seen: at least 25% ([La Habra](https://ecode360.com/44600390), extract); 25 to 70% upper, 75 to 95% shopfront ([Santa Clara downtown code](https://gocodebook.com/library/us/ca/santa-clara-zoning/chapter-18.26-downtown-form-based-code/8.2.-standards), extract).

### R7. Base, middle, top
- **Top:** parapet 2.5 ft above roof (code), one continuous cap or cornice, 1.5 to 2.5 ft deep band, at least 1.5 ft of wall between top window head and it. Style may add a center or end-bay raised parapet of 1 to 1.5 ft over whole bays only.
- **Middle:** the repeated floors, nothing changing floor to floor.
- **Base with shops:** a distinct storefront, closed at the top by a sign band and a cornice (elements: recessed entrance, bulkhead, display glass, transom, cornice; extract, [Winchester VA brochure 5](https://www.winchesterva.gov/files/assets/public/v/1/community-development/planning/2026-guidelines/brochure-5.-commercial-buildings.pdf)).
- **Base without shops:** stone or darker brick water table 2 to 3 ft high; ground windows on the same centers as above.

### R8. Shopfronts
- Shops take **whole bays**. Boundaries and piers stand on upper-floor bay lines. Pier 1.3 ft wide (code: 0.8), at party walls and corners 2 ft; where a shop spans several bays, a thin mullion post on each inner bay line.
- Bulkhead **1.5 ft** (code now 0.7). Sources: not over 2 ft ([Milwaukee guidelines](https://city.milwaukee.gov/ImageLibrary/Groups/cityDCD/realestate/CommercialBldgsforSale/PDFs-Commercial-Bldgs/Commercial-Design-Guidelines-10.8.202311.pdf), extract); 24 to 42 in (a California city code; search summaries gave it once as [Tulare](https://codelibrary.amlegal.com/codes/tulare/latest/tulare_ca/0-0-0-11863) and once as [San Bernardino](https://codelibrary.amlegal.com/codes/sanbernardinoca/latest/sanbernardino_ca/0-0-0-20028), city unconfirmed, extract).
- Chicago pedestrian streets: bottom of required glass no more than 4.5 ft above sidewalk (17-3-0504-C-2, extract via [MASCOD checklist](https://chicago.gov/content/dam/city/sites/milwaukee-avenue/MASCOD_Checklist.pdf)).
- One transom line across the whole front at 8.0 ft; display glass 1.5 to 8.0, transom 8.0 to ftf - 2.1 (code head). Sign band from ftf - 1.9 to ftf - 0.35 (code), unbroken.
- Glass set back 0.5 ft (6 to 12 in); entry recessed 3 ft (3 to 6 ft) ([Clarksburg WV](https://codelibrary.amlegal.com/codes/clarksburg/latest/clarksburg_wv/0-0-0-31826), extract). Check that a recess leaves the shop plan and door swing legal.
- Taller ground floor reads better: 14 ft (Milwaukee, same link, extract). ARLO uses 11 for every floor (code); a separate ground height is a later change that must respect the height limit.
- Each shop door sits in one bay, at the side nearest the lobby or mirrored about the building center.

### R9. Residential entrance
Lobby takes **one whole bay**, or one whole center unit's span (lobby in the middle bay, mail and common room either side, same windows). With an even number of bays use the bay next to the center line. Door 3.5 ft (code) centered in the bay, canopy no wider than the bay, head at 8.0. Drop the two 1.8 ft sidelight slots unless they fit symmetrically inside the bay.

### R10. Corners, sides, rear
- A **street side** (corner lot) is a second front: same sill, head, sash, base, sign band and cornice turned round the corner. An end home's side wall touches only **one** main room, so lay the side out in zones, front to rear (widths from `aptHome`/`aptFloor`):

| Zone | Depth, ft | Opening |
|---|---|---|
| Main room (`du - K`) | 14 to 20 | one pair, centered |
| Service strip (`K`) | 10 | kitchen: a single; bath: a single with sill 5.0; closet: a blind recess the size of a single |
| Corridor end | 5.5 | single |
| Stair | 17 | single on the landing |
| Storage behind the stair | dr - 17 (5 to 13) | none or a single |

  On a street corner prefer a **one-bed with its living room and kitchen outward** at the end (what `mir` already gives at both ends of a run), so both zones get real windows. A two-bed or studio puts a closet or bath there. Shop glass turns the corner for at least one bay. Check fire separation (openings by distance to the lot line or street center line). Check the 20 ft blank-wall limit below after placing; the storage zone and an off-center landing are where it can fail.
- A **side on a lot line** (side yard 0) stays blank; that is correct. Otherwise singles in a straight column, within the opening shares in vault [[Building code]] (none under 3 ft).
- **Blank wall** on a street: no run over 20 ft without a window or pier ([San Marino CA 23.21.03.04](https://codelibrary.amlegal.com/codes/sanmarinoca/latest/sanmarino_ca/0-0-0-23305), extract; [Salt Lake City 21A.37](https://www.slcdocs.com/Planning/Projects/MU%20Consolidation/Zoning%20Ordince%20-%20Legislative/21A.37%20Design%20Standards%20(legislative)_adoptionnote.pdf) 15 ft, extract).
- **Rear:** the rear band starts after the stair and elevator, so it has its own grid (same S, L, T rules from `rx0`), the same on all upper floors; remainder goes to blank storage at the ends. Ground-floor service rooms get high windows on those same centers, or none.
- **Side and rear material:** common brick, face brick on the street only (Chicago practice, extract, [Chicago Bungalow Association](https://www.chicagobungalow.org/post/chicago-two-flat)). Return the face brick 1 to 2 ft round the corner.

### R11. Balconies
None are drawn on apartment buildings now. If added: on whole bay columns only, every upper floor, symmetric, no wider than the bay, and the door takes the head of R4. A Juliet rail on the triple is the safe first step.

### R12. Narrow one-flat-per-floor layout (`tier`)
Two columns: the stair bay (`MF_SW`) with a single, and the flat bay with a pair or triple, both centered, repeated on every floor. Shopfront piers on the same two bay lines. Stair window on the half landing.

## 3. What the plan must do

| Function | Change |
|---|---|
| `aptFit` / `aptPack` | Choose one bay list for the front (R2) and one for the rear, once; reuse for all floors. Remove per-floor packing and free width spreading. |
| `aptHome` | Take bay widths as input (`wl`, `wb1`, `wb2` = the bays). One opening per bay, centered, `std`/`egress` type only, sizes from R4 and R5. Add end-wall side windows. Mirror by the symmetric unit list. |
| `aptFloor` | Ground floor reuses the upper bay list (R9). Stair and corridor-end windows. Common rooms and storage on a front get the bay's window. |
| `aptShop` | Take bay lines; glass per bay; door inside one bay. |
| `winZ` | For apartments return sill 2.67 and head 8.0 regardless of `st.sill`, `st.wh`, `st.fc`, and no `full` drop. |
| `aptExtras` | Piers on bay lines, water table, cornice band, side-street returns. |
| `aptBad` / `mfWinH` | Keep the light and escape tests; run after the change. |

Pass/fail checks for a bench:
1. Every upper floor has the same list of front window centers and widths.
2. Every front window center is a bay center (within 0.1 ft).
3. One sill and one head height on all upper floors; opening widths only 3.25, 6.5, 9.75.
4. Shop piers, ground windows and the entry stand on upper bay lines or centers.
5. Window list (place and size) is identical under every style.
6. A corner lot has windows on both street walls.

## 4. Styles

**A style changes only what is inside or around an opening, plus materials, base and top. It never moves or resizes a window or the building.** "Proportion and grouping" below are sash divisions inside the fixed 3.25 / 6.5 / 9.75 openings. Exists = an option already in `windowAt`, `facOf` or palettes; new = to be written. All values typical unless marked.

### A. Chicago brick (1900 to 1930; default)
Flats and "stores and flats"; courtyard buildings use the same kit with symmetric wings and an entry per stair (courtyard type matured 1910s to 1920s, extract, [MPDF](https://dnrhistoric.illinois.gov/content/dam/soi/en/web/dnrhistoric/documents/Chicago%20Courtyard%20Apartments%20Multiple%20Property%20Document%20Form.pdf)).

| Parameter | Value |
|---|---|
| Sash | double-hung, 1-over-1 or 3-over-1 (exists: grilles) |
| Grouping | gang with 4 in wood mullions |
| Lintel, sill | soldier course 8 in, stone keystone and end blocks; limestone sill 4 in (extract: limestone sills, soldier lintels, rowlock jambs, [5401 W Washington nomination](https://dnrhistoric.illinois.gov/content/dam/soi/en/web/dnrhistoric/documents/Chicago%20-%205401-5415%20W%20Washington%20Blvd.pdf)); exists: `lintels_and_sills`; keystones new |
| Base | limestone water table; shops: wood or cast-iron storefront, paneled bulkhead |
| Top | brick parapet with stone coping, corbel or metal cornice; raised center bay (new) |
| Materials, colors | red, brown or buff face brick; buff-gray stone; dark green or black storefront; cream or dark sash; common brick sides |

### B. Greystone / classical limestone
| Parameter | Value |
|---|---|
| Sash | double-hung 1-over-1; transom bar in the upper third (new) |
| Grouping | stone mullions 8 in |
| Lintel, sill | heavy stone lintel or label mold; continuous sill course (new) |
| Base | rusticated stone, 3 ft (new) |
| Top | bracketed cornice (exists: `cornice`) |
| Materials, colors | smooth limestone street front, brick sides (vault [[Types and styles]] K2); dark sash |

### C. Art Deco / Moderne (1928 to 1942)
| Parameter | Value |
|---|---|
| Sash | steel-look casements with horizontal bars (exists: `ladder`) |
| Grouping | column reads vertical: dark or patterned spandrel panel between floors, piers unbroken to the parapet (extract: piers to roofline, recessed contrasting spandrels, [333 N Michigan landmark report](https://www.chicago.gov/content/dam/city/depts/zlup/Historic_Preservation/Publications/333_North_Michigan_Bldg.pdf); spandrels new). Moderne variant: continuous sill and head bands, horizontal (extract, [Houzz](https://www.houzz.com/magazine/roots-of-style-art-deco-and-art-moderne-stsetivw-vs~20849710)) |
| Lintel, sill | thin flush stone; no casing |
| Base | polished dark stone, metal storefront |
| Top | stepped parapet raised over the center or end bays (new) |
| Materials, colors | buff or cream brick, terra cotta trim, black and metal accents |
| Note | corner-wrapping windows only if the plan gives them; a style must not add them |

### D. Mid-century (1948 to 1970)
No source read; all typical.

| Parameter | Value |
|---|---|
| Sash | sliders or picture-plus-side lights, no grilles (exists: `clean`) |
| Grouping | ribbon effect: one projecting stone or concrete frame round each column, or a colored panel joining pair to pair (new) |
| Lintel, sill | flush steel lintel, thin projecting sill |
| Base | Roman brick or stone veneer, aluminum storefront, flat canopy |
| Top | plain coping, no cornice |
| Materials, colors | tan or orange-red brick, teal or turquoise panels, aluminum sash |

### E. Contemporary brick
| Parameter | Value |
|---|---|
| Sash | casement or fixed, tall narrow lights, black (exists: `clean`) |
| Grouping | deep punched openings, 4 to 8 in reveal (3 in or more, extract, [Milwaukee guidelines](https://city.milwaukee.gov/Designguidelines/UrbanDesignResources/UrbanDesignBuildingDevelopmentTypes/Multi-Family-Residential.htm)) |
| Lintel, sill | hidden steel lintel, flush soldier course, metal sill |
| Base | dark brick; slim aluminum storefront |
| Top | flat metal coping, no cornice |
| Materials, colors | dark, gray, white or long-format brick; black frames |

### F. Modern panel and frame
| Parameter | Value |
|---|---|
| Sash | fixed plus casement, no grilles |
| Grouping | panel joints on bay lines and floor lines; accent panel beside or below an opening, same side in every column (new) |
| Lintel, sill | thin metal trim (exists: `panel` kind) |
| Base | masonry or concrete with tall storefront, clearly heavier than above |
| Top | thin coping; top floor may change color, not plane |
| Materials, colors | fiber cement or metal panel in 2 colors, at most 3 materials; wood-look accent at the entry |

## Still open
- Open the pages marked extract once the hosts are allowed, especially the courtyard MPDF, Chicago's zoning section 17-3-0504 and design guidelines.
- No source yet for bay widths or mid-century apartment fronts.
- Floor-to-floor: 10 ft leaves 2 ft above the 8.0 head for lintel and structure; check ceiling build-up.
