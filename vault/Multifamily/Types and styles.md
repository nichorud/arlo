---
type: research
tags: [multifamily, research]
status: first pass; see "How far to trust this"
---
# Multifamily types and styles

For the agents who build multifamily in ARLO. Code and zoning are only flagged here: see [[Apartment building code basics]] and [[Chicago zoning RS-3 and RT-4]].

## How far to trust this

Marks used after every number:

- **(vault p. N)**: taken from a note already in this vault, which gives the page. Not reopened in this pass.
- **(extract)**: seen only in a web search summary of the page at that URL. **The page was not opened** and no page number is known. Open it before quoting.
- **typical**: our own working value. No source.

The session's network refused missingmiddlehousing.com, nps.gov (npgallery), phila.gov, siteations.com, dnrhistoric.illinois.gov, montgomeryplanning.org, cityofsacramento.gov, luau.utah.gov and did not resolve en.wikipedia.org. So no new primary document was read and no new measured plan exists here. The only measured plan is Radford 4037, already in `vault/Precedents`. To upgrade this note, allow those hosts and read the documents listed per type.

## Words and arrangements

Some of what people ask for is an arrangement or a site condition, not a building type. Build them as parameters.

| Word | Read it as (default) | Other meaning to watch |
|---|---|---|
| side-by-side, twin, semi-detached, double, "half a double" | duplex, `arr: side` | two townhouses on two lots |
| stacked, up-down, over-under | duplex, `arr: stacked` | any type with one flat per floor |
| duplex | two homes in one building; side-by-side unless the lot is under about 40 ft wide (typical) | in New York and in luxury listings, one apartment on two floors |
| two-flat | stacked duplex, Chicago form | |
| triplex | 3 homes, stacked | one apartment on three floors; "three townhouses" |
| three-flat / three-decker, triple-decker | masonry Chicago form / wood New England form | |
| fourplex, quadplex, four-flat, four-family, quad | 4 homes, stacked 2 over 2 | "four-square" is a house style, not a fourplex |
| townhouse, townhome, rowhouse, row home, attached | a run of attached homes, each with its own door and stair | any multi-story condo |
| brownstone, greystone | a facade material and era; house or flats | ask the unit count |
| six-flat | walk-up, two mirrored three-flat tiers | |
| walk-up, apartment building, "small apartments" | small walk-up, 5 to 20 units | |
| corner apartment, corner building | walk-up or courtyard with `corner: true` | "corner unit" = one apartment with two window walls |
| bungalow court, cottage cluster, pocket neighborhood | cottage court | |
| courtyard building, U-shaped building | courtyard apartment | a house with a courtyard (`xt.cyd` in ARLO) |
| 5-over-1, podium, mixed-use, "apartments over shops" or "over parking" | podium mid-rise | 2 to 3 floors of flats over a shop is a walk-up with retail |

## Facade kits

Written in the field names of `vault/Templates/Style template.md`. All sizes, colors, regions and dates are **typical** unless marked. Each type below lists the kits it uses. New fields builders will need (not in the template): `units_per_floor`, `arr` (side/stacked), `corner`, `entries`, `gallery`.

| Kit | Look (what to draw) | Field values |
|---|---|---|
| K1 Chicago brick flat | face brick front, common brick sides, stone sills and lintels, metal or stone cornice, raised basement with half windows, entry porch one side and angled bay the other (vault NHS p. 31; CAC) | `wall: brick, roof: flat, parapet_ft: 2.5, cornice: true, front_bay: {type: angled, width_ft: 10, depth_ft: 3, floors: all}, porch: entry, first_floor_raise_ft: 4, window_w_ft: 3, window_h_ft: 5.5, sill_ft: 2.5` |
| K2 Greystone | smooth limestone front, brick sides, tall double-hung windows stacked, stone stoop with cheek walls (vault Greystone guidelines pp. 8-9, 12) | as `Chicago greystone.md` |
| K3 Brownstone / brick row | flat front, high stoop to parlor floor (brownstone) or 2-3 steps (brick), hooded windows, bracketed cornice, party walls, no side windows | as `Brownstone row house.md`, `Row house.md` |
| K4 New England wood | clapboard, corner boards, shingle bands, stacked front porches with round columns, angled bay every floor, flat or low hip roof | as `Three-decker.md` (`porch: stacked`) |
| K5 Craftsman | clapboard or shingle, low gable to the street or hip, 2 ft eaves with exposed rafters and brackets, tapered box posts on brick piers, windows grouped in pairs and threes, 3-over-1 sash | `wall: frame, roof: gable, roof_pitch_in_12: 6, ridge: front, eave_ft: 2, porch: full, porch_posts: box, porch_depth_ft: 8, grille_top: [3,1]` |
| K6 Colonial Revival | red brick or white clapboard, symmetrical, center door with fanlight or pediment, 6-over-6 sash, shutters, hip or side gable | `door: center, front_bays: 5, roof: hip, roof_pitch_in_12: 7, porch: entry, grille_top: [3,2], grille_bottom: [3,2], door_design: six` |
| K7 Mediterranean / Spanish | light stucco, red clay tile (parapet cap; hip variant: `roof: hip, roof_pitch_in_12: 4`), arched entry or first-floor arches, iron balconets, casement windows | `wall: stucco, roof_cover: tile, roof: flat, parapet_ft: 2, parts: [arch-f]` |
| K8 Tudor | brick below, stucco and dark boards above, steep front gables, arched door, casements in groups | `wall: brick, half_timber: true, roof: gable, roof_pitch_in_12: 12, front_gable: true, door: offset` |
| K9 Minimal / garden (1940s) | plain brick or siding, shallow hip or gable, small door hood, single and paired double-hung | `roof: hip, roof_pitch_in_12: 5, eave_ft: 1, porch: none, cornice: false` |
| K10 Modern infill | panel, fiber cement or brick in two or three blocks, large dark-framed windows, flat roof, canopy over entry, balconies | `wall: panel, roof: flat, parapet_ft: 1.5, modern: true, window_color: "#26282b", window_w_ft: 5, window_h_ft: 6, clean_panes: true` |
| K11 Colonnade porch block (Kansas City) | brick block fronted by multi-story columned porches (extract: [MPDF](https://mostateparks.com/sites/mostateparks/files/Historic_Colonnade_Apartment_Buildings_KC-MO.pdf); c. 1900-1930) | `wall: brick, porch: stacked, porch_posts: round, porch_piers: brick, roof: flat` |
| K12 Stucco box (dingbat) | two or three floors over open parking on thin posts, flat plain stucco front with one decoration, sliding windows (extract: [Wikipedia](https://en.wikipedia.org/wiki/Dingbat_(building))) | `wall: stucco, roof: flat, parapet_ft: 1, porch: none` |

Styles found on early apartment houses (extract): Colonial, Tudor, Spanish Colonial, Renaissance and Neoclassical revival and Art Deco in Houston 1920-1940; Arts and Crafts, Colonial Revival and Jacobethan flats in [St. Louis](https://www.stlouis-mo.gov/government/departments/planning/cultural-resources/preservation-plan/Copy-of-Part-III-The-Worlds-Fair-City-Multi-Families.cfm); see also the [Los Angeles multifamily context statement](https://planning.lacity.gov/odocument/1a7b1647-4516-45da-9cff-db2db3b9b440/Multi-FamilyResidentialDevelopment_1910-1980.pdf).

## Shared rules for the plans

- Frame as in `vault/Precedents`: x from the left seen from the street, y from the rear (0) to the front. Rooms are `Type: x, y, w, h` in feet, using ARLO's `RT` names.
- All plans in this note are **typical** (drawn for this note, not from a source). They were checked by script: inside the footprint, no overlaps, living rooms and bedrooms on a window wall, bedrooms and baths reached from a hall or public room. Furniture, doors and fixtures were not checked; run ARLO's own rules on them.
- Stack identical floors; put kitchens and baths over each other. Mirror neighbors so wet rooms and stairs share walls.
- Common stair cell, 3 or more units: about **8 x 16 ft** U-shaped for a 10 ft floor (typical, from IBC riser 7 in / tread 11 in: verify). The 5 x 12 ft stairs in the three-decker precedent cannot climb a full floor; do not copy them.
- 1 to 2 homes and townhouses fall under the IRC, 3 or more stacked homes under the IBC (see the code notes). Flags only: exits (1 stair allowed up to 3 stories and 4 units a floor, vault IBC), sprinklers, fire separation between units and at party walls, side-wall window limits by setback, accessibility, parking, and local zoning (units per lot area).
- Unit sizes, national apartment averages 2024 (extract: [RentCafe](https://www.rentcafe.com/blog/rental-market/market-snapshots/national-average-apartment-size-2025/)): studio 457, 1 bed 735, 2 bed 1,097 sf.

## The types

### 1. Duplex, side by side

- **Where, era:** nationwide; 1900 to today (typical)
- **Lot:** 50 x 100 ft alley-loaded, 55 x 110 front-loaded in the reference model (extract: [MMH](https://missingmiddlehousing.com/?p=4277)); narrowest workable about 40 ft (typical)
- **Building:** 36 x 34 ft, 1 story, 2 units of about 612 sf (extract, same). Two-story version 36-48 wide x 30-44 deep, 900-1,400 sf a unit (typical)
- **Entry, stair:** two front doors, no shared space. Two stories: each unit its own stair against the party wall
- **Layout:** mirror about the party wall; living front, kitchen and bath middle, bedrooms rear
- **Facades:** K5, K6, K9, K10. Porch shared or two small ones; one roof so it reads as one house
- **Precedent:** none measured. Reference: https://missingmiddlehousing.com/?p=4277 (extract)
- **Words:** duplex, twin, double, side by side, semi-detached, two units next to each other

**Plan A (typical). Duplex, side by side: LEFT unit, one floor (unit B mirrored about x=18).** W 18, D 34.

```
Living room: 0, 21, 12, 13
Entry: 12, 28, 6, 6
Closet: 12, 21, 6, 7
Kitchen: 0, 13, 8, 8
Hall: 8, 13, 5, 8
Bathroom: 13, 13, 5, 8
Bedroom: 0, 0, 10.5, 13
Bedroom: 10.5, 0, 7.5, 13
```

### 2. Duplex, stacked

- **Where, era:** nationwide; 1890s-1930s and today (typical)
- **Lot:** 45-75 ft wide front-loaded, 40-70 alley-loaded (extract: [MMH](https://missingmiddlehousing.com/?p=4278)). City lots down to 25 ft work as a two-flat
- **Building:** 28-55 wide x 28-60 deep, reference 24 x 42, 2 stories, 1 unit a floor (extract, same)
- **Units:** about 1,000 sf on a 24 x 42 floor (arithmetic from the extract)
- **Entry, stair:** two front doors side by side or one door to a small lobby; straight private stair to the upper flat along a side wall, about 3.5 x 14 ft (typical); second way out at the rear
- **Layout:** use the two-flat plan, widened
- **Facades:** K4, K5, K6, K7, K8; porch on both floors or one full porch
- **Precedent:** St. Louis and Milwaukee two-family flats (extract: [St. Louis plan](https://www.stlouis-mo.gov/government/departments/planning/cultural-resources/preservation-plan/Copy-of-Part-III-The-Worlds-Fair-City-Multi-Families.cfm)); no measured plan
- **Words:** stacked duplex, upstairs downstairs, up-down, flat upstairs, income unit above

### 3. Two-flat (Chicago)

- **Where, era:** Chicago; 1900-1930 (vault)
- **Lot:** 25 x 125 ft standard (vault Greystone p. 3)
- **Building:** 25 x 61.5 ft, 2 flats over a raised basement 3-6 ft (vault [NHS Common Conversions](https://www.siteations.com/NHSprototypes/downloads/commonConversions-digital.pdf) pp. 30-31)
- **Units:** 780 sf 1 bed, 900 sf 2 bed, 1,400 sf 3 bed averages (vault NHS p. 31)
- **Entry, stair:** shared front stair on the entry side, rear porch and exterior stair to each flat (vault NHS pp. 31-32). Windowless party wall along the common stair
- **Plan to build:** **Plan G (typical)**, 20 ft wide, fits a 25 ft lot with about 5 ft of side yards
- **Measured reference:** `vault/Precedents/Chicago two-flat Radford Design No 4037.md`, 25 ft wide with a 9 x 10 common stair: too wide for a 25 ft lot with side yards. Also `vault/Layouts/Two-flat stacked plan.md`
- **Facades:** K1, K2; style notes `Chicago two-flat.md`, `Chicago greystone.md`
- **Words:** two-flat, 2-flat, Chicago two flat, greystone two-flat, garden unit (a basement third unit)

**Plan G (typical). Two-flat / three-flat floor, 20 x 66 with both common stairs; LEFT unit if mirrored about x=20 into a six-flat.** W 20, D 66.

```
Stair: 0, 50, 8, 16
Entry: 0, 44, 8, 6
Living room: 8, 44, 12, 22
Primary bedroom: 0, 31, 11, 13
Bedroom: 0, 20, 11, 11
Closet: 0, 16, 8, 4
Hall: 11, 16, 3.5, 28
Hall: 8, 16, 3, 4
Walk-in closet: 14.5, 32, 5.5, 12
Bathroom: 14.5, 24, 5.5, 8
Laundry: 14.5, 16, 5.5, 8
Kitchen: 0, 0, 12, 16
Stair: 12, 0, 8, 16
```

Both stairs are inside the 20 x 66 footprint. Side-wall bedroom windows depend on side yard and code; not valid between party walls.

### 4. Three-flat and three-decker

- **Where, era:** three-flat: Chicago, brick. Three-decker: Massachusetts, Rhode Island, Connecticut, upstate New York, 1870-1920, wood (vault)
- **Lot:** three-flat 25 x 125 (vault). Three-decker 30-45 wide (vault style note, typical) x about 100 deep (typical)
- **Building:** three-flat 20-22 x 60-75 (typical). Three-decker 26 x 52 (vault precedent, typical dimensions), 3 stories, 1 flat a floor, 900-1,300 sf (typical)
- **Entry, stair:** front stair hall at one front corner, rear stair at the back, both shared; porches front and rear on every floor (three-decker)
- **Plan:** `vault/Precedents/New England three-decker.md` (documented type; enlarge both stairs, see shared rules). Three-flat: Plan G on three floors
- **Facades:** three-flat K1, K2, K3; three-decker K4
- **Precedent:** [NPS, Worcester Three-Deckers](https://npgallery.nps.gov/NRHP/GetAsset/NRHP/64000305_text) (extract: 3 flats on 3 floors, shared front and rear stairs); [Wikipedia](https://en.wikipedia.org/wiki/Three-decker_(house)) (vault)
- **Words:** three-flat, three-decker, triple-decker, triplex, three units stacked

### 5. Fourplex, stacked (four-family flat)

- **Where, era:** nationwide; strong in St. Louis and the Midwest (extract: four units stacked two over two, [WUSTL thesis](https://openscholarship.wustl.edu/stlouis/1)); 1900s-1950s and today (dates typical)
- **Lot:** 50-75 wide front-loaded, 45-65 alley-loaded, 100-150 deep (extract: [MMH](https://missingmiddlehousing.com/?p=4685) and [second page](https://missingmiddlehousing.com/?p=4282); the search did not show which holds which figure)
- **Building:** 34-56 x 32-60 ft, 2 to 2.5 stories (extract, same); reference 40 x 60 (extract)
- **Units:** 4; 500-1,200 sf each (extract, same)
- **Entry, stair:** one center front door, one shared stair at the middle of the front, 2 doors a landing
- **Layout:** two mirrored units per floor; Plan B gives about 816 sf; deepen bedrooms and kitchen for more
- **Facades:** K5, K6, K7, K8, K9. Must read as a large house: one door, one roof, porch across
- **Precedent:** Berkeley, California example: 50 x 155 ft lot, 36 x 60 ft building, 4,320 sf (extract: MMH, same search); no measured plan
- **Words:** fourplex, quadplex, four-flat, four family, quad, 4 units

**Plan B (typical). Fourplex, stacked: LEFT unit of a 40 x 44 floor (right unit mirrored about x=20; both floors alike).** W 20, D 44.

```
Living room: 0, 28, 16, 16
Entry: 14, 22, 6, 6
Kitchen: 0, 13, 9, 15
Hall: 9, 13, 5, 15
Bathroom: 14, 13, 6, 9
Primary bedroom: 0, 0, 11.5, 13
Bedroom: 11.5, 0, 8.5, 13
```

**Plan B, whole floor with both units and the shared stair (typical).** W 40, D 44.

```
Living room: 0, 28, 16, 16
Entry: 14, 22, 6, 6
Kitchen: 0, 13, 9, 15
Hall: 9, 13, 5, 15
Bathroom: 14, 13, 6, 9
Primary bedroom: 0, 0, 11.5, 13
Bedroom: 11.5, 0, 8.5, 13
Living room: 24, 28, 16, 16
Entry: 20, 22, 6, 6
Kitchen: 31, 13, 9, 15
Hall: 26, 13, 5, 15
Bathroom: 20, 13, 6, 9
Primary bedroom: 28.5, 0, 11.5, 13
Bedroom: 20, 0, 8.5, 13
Stair: 16, 28, 8, 16
```

Unit door from the landing into Entry. Rear stair or second exit per code.

### 6. Townhouse / rowhouse

- **Where, era:** Philadelphia, Baltimore, Washington, New York, Boston historically; new townhouses nationwide; 1800-today (typical)
- **Lot:** 14-25 ft a unit (vault style notes). Draft Knoxville code: 18 ft with alley, 20 without (extract: [table](https://knoxvilletn.gov/UserFiles/Servers/Server_109478/File/CommunityDevelopment/MissingMiddle/Proposed-MH-Dimensional-Standards.pdf))
- **Building:** 16-25 wide x 35-55 deep a unit (extract, same); 2 to 3 stories; 3-5 or 4-8 in a run (extract: [Utah toolkit](https://luau.utah.gov/wp-content/uploads/UMH_MMH-Toolkit_NeighborhoodTypes_Central.pdf))
- **Units:** porchfront 1,200-1,500 sf, trinity 400-600 sf (vault [Philadelphia Rowhouse Manual](https://www.phila.gov/media/20190521124726/Philadelphia_Rowhouse_Manual.pdf) pp. 6, 8)
- **Entry, stair:** own front door and own stair, straight run on a party wall; no shared space
- **Layout:** living front, kitchen rear; bedrooms up. Tuck garage: off the alley at the rear, or under the house with living raised
- **Facades:** K3, K6 (Federal), K10; vary color or cornice unit by unit; no side windows except end units
- **Precedent:** **vault**: porchfront 16 x 44, trinity 14 x 16, Hatfield 1844 New York row house
- **Words:** townhouse, townhome, rowhouse, row home, attached homes, brownstone

**Plan E1 (typical). Townhouse 20 x 40, ground floor (end units add side windows).** W 20, D 40.

```
Entry: 0, 34, 7.5, 6
Living room: 7.5, 28, 12.5, 12
Closet: 0, 28, 3.5, 6
Hall: 3.5, 15, 4, 19
Stair: 0, 15, 3.5, 13
Dining: 7.5, 15, 12.5, 13
Powder room: 0, 8, 4, 7
Mudroom: 0, 0, 4, 8
Kitchen: 4, 0, 16, 15
```

**Plan E2 (typical). Townhouse 20 x 40, upper floor.** W 20, D 40.

```
Primary bedroom: 0, 28, 20, 12
Stair: 0, 15, 3.5, 13
Hall: 3.5, 15, 4, 13
Primary bath: 7.5, 21, 12.5, 7
Hall: 7.5, 15, 5.5, 3
Laundry: 7.5, 18, 5.5, 3
Bathroom: 13, 15, 7, 6
Bedroom: 0, 0, 10, 15
Bedroom: 10, 0, 10, 15
```

Stair 3.5 x 13 is tight: 15 or more treads need about 12.5 ft plus landings outside the cell (typical). Front door into Entry, rear door into Mudroom.

### 7. Cottage court / bungalow court

- **Where, era:** Pasadena and Los Angeles from about 1910 (extract: Gartz Court 1910), now nationwide (typical)
- **Lot:** reference 125 x 150 for 6 cottages, or 110 x 150 with alley (extract: [MMH](https://missingmiddlehousing.com/?p=4279)). Historic wide courts 100 ft or more, narrow about 75 (extract: [NRHP form](https://npgallery.nps.gov/NRHP/GetAsset/NRHP/98000244_text)); one narrow example on 60 ft (extract, probably [Mentor Court](https://en.wikipedia.org/wiki/Mentor_Court), unconfirmed)
- **Building:** each cottage 18-24 wide x 24-36 deep, 1 to 1.5 stories, 12-18 ft to eave; typical unit 840 sf (extract: MMH)
- **Units:** 6 in the reference; 6-10 historically (extract: [LA context](https://planning.lacity.gov/odocument/1a7b1647-4516-45da-9cff-db2db3b9b440/Multi-FamilyResidentialDevelopment_1910-1980.pdf))
- **Site:** two rows facing a court open to the street, often one cottage closing the rear; court 20-30 ft wide (typical). Every door faces the court
- **Facades:** K5 (the classic), K7, K6, K9; one style for the whole court, porches on the court
- **Precedent:** [Bungalow Courts of Pasadena, NRHP](https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/64000063.pdf) (extract, identity of this file not confirmed)
- **Words:** cottage court, bungalow court, cottage cluster, tiny houses around a garden

**Plan F (typical). Cottage, 24 x 32, one floor (y=32 faces the court).** W 24, D 32.

```
Entry: 0, 26, 5, 6
Closet: 0, 18, 5, 8
Living room: 5, 18, 11, 14
Kitchen: 16, 18, 8, 14
Closet: 0, 13, 9, 5
Hall: 9, 13, 6, 5
Bathroom: 15, 13, 9, 5
Primary bedroom: 0, 0, 12, 13
Bedroom: 12, 0, 12, 13
```

### 8. Courtyard apartment

- **Where, era:** Chicago (1889-1969, extract), Los Angeles; typical 1910s-1920s (typical)
- **Lot:** **needs combined lots**: 100-135 wide front-loaded, 85-125 alley, 100-150 deep (extract: [MMH](https://missingmiddlehousing.com/?p=4286), also listed as [courtyard apartments](https://missingmiddlehousing.com/types/courtyard-apartments/)). Chicago example 100 x 125, U court, 18-24 units, 60 ft max height (extract: [City RFP](https://www.chicago.gov/content/dam/city/sites/dpd-rfqs-and-rfps/pdfs/Courtyard_Building_RFP_UPDATE_102826.pdf))
- **Building:** main building 50-100 wide x 40-80 deep, 1 to 3.5 stories (extract: MMH)
- **Entry, stair:** doors off the court. Reference model: a shared stair serves up to 3 units (extract: MMH). Chicago pattern, used in Plan C: 2 units a landing on every floor, no corridor, units running court to rear (extract: [Edgewater](http://www.edgewaterhistory.org/ehs/local/courtyard-buildings))
- **Massing on 100 x 125:** U of two 30 ft wings and a 30 ft rear bar around a 32 ft court open to the street: 92 ft wide, 4 ft side yards (typical)
- **Layout:** repeat the two-unit tier (Plan C, about 656 sf) around the U; corner tiers need their own plan (not drawn)
- **Facades:** K1 with stone trim, K7, K8, K6; entry surrounds at each court door
- **Precedent:** [Courtyard Apartment Buildings in Chicago, MPDF](https://dnrhistoric.illinois.gov/content/dam/soi/en/web/dnrhistoric/documents/Chicago%20Courtyard%20Apartments%20Multiple%20Property%20Document%20Form.pdf) (not opened)
- **Words:** courtyard apartment, courtyard building, U-shaped apartments, L-shaped apartments

**Plan C (typical). Courtyard tier: LEFT unit of a 48 x 30 two-unit landing (y=30 faces the court; right unit mirrored about x=24).** W 24, D 30.

```
Living room: 0, 14, 13, 16
Entry: 13, 24, 7, 6
Dining: 13, 14, 7, 10
Hall: 11, 8, 6, 6
Primary bedroom: 0, 0, 11, 14
Bathroom: 11, 0, 6, 8
Kitchen: 17, 0, 7, 14
```

**Plan C, whole floor with both units and the shared stair (typical).** W 48, D 30.

```
Living room: 0, 14, 13, 16
Entry: 13, 24, 7, 6
Dining: 13, 14, 7, 10
Hall: 11, 8, 6, 6
Primary bedroom: 0, 0, 11, 14
Bathroom: 11, 0, 6, 8
Kitchen: 17, 0, 7, 14
Living room: 35, 14, 13, 16
Entry: 28, 24, 7, 6
Dining: 28, 14, 7, 10
Hall: 31, 8, 6, 6
Primary bedroom: 37, 0, 11, 14
Bathroom: 31, 0, 6, 8
Kitchen: 24, 0, 7, 14
Stair: 20, 14, 8, 16
```


### 9. Small walk-up, 5 to 20 units (includes six-flat)

- **Where, era:** nationwide; 1900-1930s brick, 1950s-60s stucco, today (typical)
- **Lot:** reference medium multiplex 95-120 wide front-loaded, 75-100 alley (extract: [MMH](https://missingmiddlehousing.com/?p=4283)). Chicago six-flat on a single 25 x 125: about 20 x 72 footprint, 720 sf a unit, 2 a floor (extract: [Chicago Cityscape](https://publish.obsidian.md/chicagocityscape/standard6383design), a proposal)
- **Building:** 50-80 x 35-75 ft, reference 75 x 65 (extract: MMH), 2 to 3 stories
- **Units:** 5-12 in 2 to 2.5 stories; typical size about 765 sf (extract: MMH). Colonnade walk-ups: 6 units in 3 stories, central halls (extract: [Missouri parks](https://mostateparks.com/sites/mostateparks/files/Paris%20and%20Weaver%20Apt.%20Bldgs.pdf))
- **Entry, stair:** three layouts: (a) tiers: 2 units a landing, one stair per pair; (b) corridor across the lot width, units front and rear, stairs at both ends; (c) exterior gallery with open stairs
- **Layout:** (b): Plan D front and rear of a 6 ft corridor gives a 66 ft deep building; 3 across = 72 ft plus an 8 ft stair bay at each end = 88 ft wide, 6 a floor. Front units are Plan D turned 180 degrees. Studio = 16 x 30; 2 bed = 36 x 30 (typical)
- **Six-flat variant A:** two three-flats mirrored: Plan G and its mirror, 40 x 66 ft, needs about a 50 ft lot (typical). The x=20 wall has no windows
- **Six-flat variant B:** 2 units a floor on one 25 ft lot, about 20 x 72 (Cityscape proposal above). **Needs its own plan**: Plan D is 24 ft wide and does not fit
- **Facades:** K1, K11, K9, K12, K10, K6
- **Precedent:** [Radford, Stores and Flat Buildings, 1913](https://digital.library.cornell.edu/catalog/hearth4303611) (four and six flats; Design 4024 at pp. 70-71 per [Smithsonian](https://blog.library.si.edu/?p=24602), extract). Best next source: public domain, measured plans
- **Words:** walk-up, small apartment building, six-flat, 8-unit, garden apartments, dingbat

**Plan D (typical). Walk-up / podium corridor unit, 1 bed, 24 x 30 (y=0 window wall, y=30 corridor wall).** W 24, D 30.

```
Living room: 0, 0, 13, 17
Primary bedroom: 13, 0, 11, 14
Kitchen: 0, 17, 13, 7
Laundry: 0, 24, 9, 6
Entry: 9, 24, 4, 6
Hall: 13, 14, 3, 16
Walk-in closet: 16, 14, 8, 8
Bathroom: 16, 22, 8, 8
```

### 10. Corner apartment (variant of 8 or 9)

- **Where:** any corner lot (typical)
- **Lot:** 50 x 100 ft and up (typical)
- **Rules:** two street fronts: both get the finished facade, windows and bays; entry on the main street or a cut corner; living rooms wrap the corner; no side yard on the street side (check zoning); parking off the alley or rear
- **Layout:** Plan D units on each leg of an L, the corner unit with windows on two sides; stair at the inside corner (typical)
- **Facades:** K1 with corner bay or turret, K3, K10; a shop on the ground floor is common
- **Words:** corner building, corner apartments, flatiron, shop with apartments above

### 11. Mid-rise over podium

- **Where, era:** growing cities nationwide; 2000s-today (typical)
- **Lot:** **needs an assembled lot**: 100 x 125 ft or larger (typical)
- **Building:** up to 5 wood floors over a concrete ground floor (extract: [StructureMag](https://www.structuremag.org/article/5-over-2-podium-design/); vault IBC pp. 5-15, 5-16). Depth 64-70 ft double-loaded; ground floor 12-15 ft high, upper 10-11 ft (typical)
- **Units:** 30 and up; 8-20 a floor (typical); sizes as the national averages above
- **Entry, stair:** one lobby, elevator, 2 stairs, double-loaded corridor; parking or shops below. Parking bay with two stall rows and aisle about 60 ft (typical)
- **Layout:** Plan D repeated on both sides of a 6 ft corridor (66 ft deep), plus about 16 ft of length for two stair bays and an elevator bay (typical)
- **Facades:** K10; masonry base, lighter upper floors, bays or color breaks every 24-36 ft, top floor set off (typical). Also K1 scaled up
- **Precedent:** [5-over-1](https://en.wikipedia.com/wiki/5-over-1) (extract); no plan source
- **Words:** mid-rise, 5-over-1, podium, apartments over parking, mixed-use building

## For the builder

s = sourced (mostly search extracts, see marks above); v = vault; t = typical. Feet, sf per unit.

| Type | Lot width (min-usual) | Lot depth | Footprint W x D | Stories | Units/floor (total) | Unit sf | Entry and stair |
|---|---|---|---|---|---|---|---|
| Duplex side | 40t - 50s | 100-110s | 36x34s | 1s-2t | 2 (2) | 612s; 900-1400t | 2 doors, private |
| Duplex stacked | 40-75s | 100-150t | 24x42s (28-55 x 28-60s) | 2s | 1 (2) | ~1000s | private stair t |
| Two-flat | 25v | 125v | 20x66t (Radford 25x61.5v) | 2 + basement v | 1 (2) | 780/900/1400v | shared front, rear exterior v |
| Three-flat | 25v | 125v | 20x66t | 3t | 1 (3) | 900-1200t | front + rear shared v |
| Three-decker | 30-45t | 100t | 26x52t | 3v | 1 (3) | 900-1300t | front + rear shared v |
| Fourplex | 45-75s | 100-150s | 40x44t (34-56 x 32-60s) | 2-2.5s | 2 (4) | 500-1200s | 1 door, 1 center stair t |
| Townhouse | 14-25v/s a unit | 80-125t | 16-25 x 35-55s | 2-3s | 1 home (3-8 in run s) | 1200-2000t; 400-1500v | own door and stair |
| Cottage court | 60-125s | 150s | 18-24 x 24-36s each | 1-1.5s | (6-10s) | 840s | doors on court |
| Courtyard apt | 85-135s | 100-150s | 50-100 x 40-80s; U 92 wide, 30 deep wings, on 100x125t | 1-3.5s | 2 a landing t (18-24s) | 656t | court stairs |
| Walk-up | 50t (six-flat A), 25s (B), 75-120s | 125t | 40x66t; 20x72s; 75x65s; corridor 88x66t (lot 95+t) | 2-3s | 2-6 (5-20) | 720-765s | tiers, corridor or gallery |
| Corner | 50t | 100t | L, legs 30-66t | 3t | varies | 720t | corner or street door |
| Podium | 100t+ | 125t+ | 64-70t deep | 1+5s | 8-20t (30+t) | 457/735/1097s | lobby, elevator, 2 stairs |

Lot widths are gross: subtract side yards before fitting a footprint. A 25 ft city lot leaves about 20 ft (25 x 61.5 Radford has no side yards and does not fit under today's Chicago RS-3 setbacks without narrowing: check).

### Build order

1. **Two-flat** (Plan G, typical; Radford as the measured reference; style notes exist; ordinary 25 ft lot).
2. **Three-flat and three-decker** (same stacking, plus a third floor and real stairs).
3. **Stacked duplex, then side-by-side duplex** (mirroring; reuses the single-family planner per unit).
4. **Fourplex** (first shared center stair; mirror plus stack; the most asked "missing middle" type, typical judgment).
5. **Townhouse row** (repeat and mirror a narrow house; three precedents in the vault).
6. **Walk-up and six-flat**, with the corner variant (needs corridor/tier logic; reuses the Plan D unit).
7. **Cottage court** (many small houses and a court: a site layout problem; wide lot).
8. **Courtyard apartment** (wide or combined lot; corner tiers not yet drawn).
9. **Podium mid-rise** (assembled lot, elevator, parking; weakest sources).

Data model that covers all of it (suggestion): unit plan (rooms) + arrangement (`stack`, `mirror`, `repeat`) + circulation (`private`, `sharedStair`, `corridor`, `court`) + facade kit. `mfCode()` in `index.html` already reports construction type, stairs and elevator for the massing; reuse it.

### Still uncertain

- Every **(extract)** number: confirm on the page. Missing Middle figures mix front-loaded, alley and "ideal" values; do not treat them as code.
- HABS leads named by search, photographs only, no drawings seen: 615-617 East Fifth Street (duplex), Santa Ana; 1016-18 Sylvanie (duplex), St. Joseph, Missouri (loc.gov).
- No measured plan for duplex, fourplex, courtyard, cottage, walk-up or podium. Sources to read next: Radford 1913, the Chicago courtyard MPDF, HABS (search loc.gov by building type), the Kansas City colonnade MPDF.
- Podium, corner and stair sizes are judgment.
