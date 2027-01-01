---
type: code
basis: 2021 IBC (three or more units), 2021 IRC (houses, duplexes, townhouses), Chicago Title 14B flagged separately
status: partly verified; see the status marks
researched: 2027-01-01
tags: [code, multifamily, egress, accessibility]
---
# Multifamily building code for ARLO

All in our own words. This is a design aid, not a code review. Local adopted editions and amendments override every number here (several places now allow single-stair buildings the 2021 IBC does not), so **keep exit, height and area limits as per-jurisdiction parameters, not constants**.

## How to read the marks
- **[V p.x]** value from [[International Building Code 2021]] (the owner's copy, read in full; printed page).
- **[S]** value seen only in a web search summary of a secondary or local-code source. Not checked against the code text.
- **[M]** from model memory. Not verified in this research.
- **[T]** typical practice or a drafting assumption, not a code minimum.
- **Section numbers** are from memory unless a search result showed them (1006.3.4, 1031, 708.3, 420.2, 1020.5, 1108.6). The vault note gives pages, not sections. Check a section before quoting it to a user.
- Not reachable in this session: codelibrary.amlegal.com (Chicago's code), dceo.illinois.gov (Illinois Accessibility Code), chicago.gov PDFs (refused). So **no Chicago or Illinois text was read directly**.

Measuring: widths are **clear, between finished faces** (handrails and door swings aside, as noted). Travel distances are **along the walking path** on the centerline, not straight lines. Exit separation is a **straight line**.

## 1. Which code
| Building | Code | Group |
|---|---|---|
| 1 or 2 units, up to 3 stories | IRC (R101.2) | — |
| Townhouses (attached, ground to roof, each with its own way out), up to 3 stories | IRC (R101.2) | — |
| 3 or more units stacked or sharing exits | IBC (101.2, 310.3) [V p.1-1, 3-10] | R-2 |
| Chicago, any size | Title 14B, IBC-based, no IRC [S/M]; houses and two-flats are its own group R-5 [S, scope M] | R-5 or R-2 |

Illinois asks every town for a baseline code (PA 103-0510, see [[Illinois residential code basics]]).

### Counting stories (matters for a tuck-under building)
- A parking level at grade **is a story above grade plane** (IBC 202) [M]. It counts for the single-exit table, the elevator trigger and NFPA 13R's limit. A "3 over 1" is four stories and **needs two stairs**.
- It may be left out **only for construction type**: one story of Type I (concrete) parking with a grade entrance under Group R, stories counted from the floor above (IBC 510.4) [V p.5-15, 5-16].
- A podium with a 3-hour deck (510.2) [M] counts as a separate building for stories, area and construction type, but not for height in feet. Do not use it to justify one stair.
- A basement counts for exits (it is a row in the single-exit table) but is a story above grade plane only if the floor over it stands high enough (IBC 202: over 6 ft above grade plane on average, or 12 ft at any point) [M].

## 2. Exits

### One exit from a story (IBC 1006.3.4, Table 1006.3.4(1))
All of these together:
1. Stories: basement, 1st, 2nd, 3rd. From the 4th story, not allowed [V p.10-8; S].
2. At most **4 dwelling units on the story** [V p.10-8; S].
3. Exit access travel distance at most **125 ft** from the farthest point to the exit (the stair door) [V p.10-8; S].
4. Sprinklers, NFPA 13 or 13R [S].
5. **Escape windows** (1031) in the bedrooms [S]. In R-2, IBC 1031.2 asks for them on stories with only one exit; with two exits they are not required [M]. ARLO should still draw them.

### One door from a unit or a floor space (Table 1006.2.1)
- One door from a unit while the occupant load is 20 or less [V p.10-6]; load is gross area / 200 sf [V p.10-3], so up to 4,000 sf.
- **Common path of travel** (the part of the route before two directions exist) at most **125 ft**, sprinklered R-2 [S].

### Two exits
- Needed from the 4th story, or with more than 4 units on a story, or over 125 ft [V p.10-8].
- Exit doorways at least **1/3 of the floor's greatest diagonal** apart with sprinklers (1/2 without) (1007.1.1) [V p.10-8], straight line.
- Travel distance to the nearer exit at most **250 ft**, sprinklered R-2 (Table 1017.2) [M].
- Dead-end corridor at most **50 ft** with NFPA 13 in R-2 (1020.5) [S]; **20 ft** otherwise, including 13R [M]. A dead end shorter than 2.5 times the corridor width is not limited [S].
- The way out never passes through a bedroom or bath (1016.2) [V p.10-31], nor through another unit, a storage room or a kitchen of another space [M].
- At least half of the exits discharge straight outside; the rest may cross a lobby (1028.2) [M]. A side yard used as the way out is 44 in wide [V p.10-43].

## 3. Stairs, halls, doors

| Item | Value | How measured | Section / status |
|---|---|---|---|
| Common stair width | 44 in; **36 in** when it serves fewer than 50 people | clear; handrails may project 4.5 in | 1011.2 [V p.10-22]; projection [M] |
| Common stair riser / tread | 7 in max / 11 in min | | 1011.5.2 [V p.10-22] |
| Stair inside a unit | 7¾ in / 10 in, 36 in wide | | 1011.5.2 [V p.10-22] |
| Rise of one flight | 12 ft max | | 1011.8 [V p.10-24] |
| Headroom | 80 in | | 1011.3 [V p.10-24] |
| Landing | depth and width at least the stair width; straight runs need no more than 48 in | clear | 1011.6 [M] |
| Handrail / guard | 34–38 in / 42 in at drops over 30 in | | 1014, 1015 [V p.10-28 to 10-30] |
| Roof access | stair or hatch from 4 stories | | 1011.12 [V p.10-25] |
| Common corridor | 44 in; **36 in** when it serves fewer than 50 people | clear | 1020.3 [V p.10-34; S] |
| Hall inside a unit | 36 in | clear | [V p.10-34] |
| Egress door | 32 in clear, 78 in high in a unit (80 in elsewhere) | face of door to stop, open 90° | 1010.1.1 [V p.10-13]; 80 in [M] |
| Doors into a common corridor | reduce width by no more than half while swinging, project 7 in max when open | | 1005.7.1 [M] |
| Swing | out, in the way of escape, when serving 50 or more; a unit entry swings into the unit | | 1010.1.2.1 [M] |
| Landing at a door | level each side, as wide as the door, 44 in deep in common areas | | 1010.1.6 [M] |

**Stair box for 10 ft floor to floor** (arithmetic from the table, U-shaped stair): 18 risers at 6.67 in, two flights of 8 treads (88 in). With 44 in stair and landings, 4 in well: clear **7 ft 8 in × 14 ft 8 in**. With 36 in: 6 ft 4 in × 13 ft 4 in. Add walls. At 11 ft floors: 19 or 20 risers, one more tread per flight (+11 in). Add a 30 × 48 in wheelchair space at a landing only where an area of refuge is required; sprinklered R-2 needs none (1009.3) [M].

## 4. Fire separation, sprinklers, wall thickness

### Ratings
| Element | Rating | Section / status |
|---|---|---|
| Wall between units, and unit to corridor or other use | 1 hour; ½ hour in Type IIB, IIIB, VB with sprinklers (13R only if protection reaches the space above the wall) | 420.2, 708.3 [V p.7-14; S] |
| Floor between units | 1 hour; ½ hour in IIB, IIIB, VB with NFPA 13 | 420.3, 711.2.4 [V p.7-17; S, sources conflict] |
| Corridor walls (common) | ½ hour with sprinklers, R occupancy over 10 people; not needed inside a unit | Table 1020.2 [S, footnote unclear] |
| Unit door to corridor | 20 minute, self-closing | 716 [M] |
| Exit stair and elevator shaft | 1 hour up to 3 stories connected; **2 hours from 4** (basement counts) | 713.4, 1023.2 [V p.10-36] |
| Sound, between units and to common space | STC 50 walls and floors; IIC 50 floors | 1206 [V p.12-5]; IIC [M] |
| Garage to dwelling (R-2 over S-2) | 1 hour with sprinklers; under 510.4 the floor matches the parking's type and that rating | 508.4 [M] |
| Private garage (up to 1,000 sf) | ½ in board, ⅝ in under rooms, solid self-closing door, none into a bedroom | 406.3 [V p.4-11, 4-12] |

### Wall thickness to draw [T]
| Wall | Draw |
|---|---|
| Between units (1 h + STC 50) | 10 in (double 2×4 studs); 7 in minimum with resilient channel |
| Unit to corridor | 6 in |
| Stair or shaft, 1 hour | 6 in |
| Stair or shaft, 2 hour | 8 in |
| Partition inside a unit | 4.5 in |
| Floor between units | 14 in structure and finish |

A single 2×4 wall with ⅝ in board each side (about 4¾ in) is a tested 1-hour wall [V p.7-48] but does not by itself reach STC 50 [M].

### Outside walls near the lot line (Table 705.8)
Openings as a share of the wall, per story: under 3 ft none; 3–5 ft 15%; 5–10 ft 25% with sprinklers, 10% without; 10–15 ft 45%; 15–20 ft 75%; from 20 ft free [V p.7-8]. "With sprinklers" here means NFPA 13, not 13R [M]. Walls under 10 ft from the line are rated 1 hour (wood under 5 ft) [V p.7-6].

### Sprinklers
- Every R building is sprinklered (903.2.8) [V p.9-4].
- **NFPA 13R** is allowed up to 4 stories above grade plane and a top floor 30 ft above fire truck access (903.3.1.2) [V p.9-7]; also 60 ft of building height (504.3) [S/M]. Otherwise NFPA 13.
- 13R buys less: no 50 ft dead end, no sprinklered area increase, no sprinklered window percentages [M].
- NFPA 13D is for houses and duplexes.

## 5. Construction type, height, area, elevator

| Type (R-2) | Stories, NFPA 13 or 13R | Height, ft | Area per floor, 13R [= table "7,000"] | Area per floor, NFPA 13, multistory |
|---|---|---|---|---|
| VB wood | 3 [V p.5-2 to 5-9] | 60 [M] | 7,000 [V] | 21,000 [M] |
| VA wood, 1 h | 4 [V] | 70 (60 with 13R) [M] | 12,000 [M] | 36,000 [M] |
| IIIA masonry shell, wood inside | 5 (13R: 4) [V; 13R M] | 85 (60) [M] | 24,000 [M] | 72,000 [M] |
| Concrete or steel | 5–12 and up [V] | | | |

Area is per floor, before frontage increase (506.3) [M]; total area is also limited (three floors' worth) [M]. The area and story tables are 504.3, 504.4 and 506.2. A downtown fire district may bar wood [V p.D-1].

### Elevator
- An accessible floor **4 or more stories above the exit level** needs an elevator as an accessible way out (1009.2.1) [V p.10-10]. So required from 5 stories.
- In buildings of 4 or more stories, an elevator car takes an 84 × 24 in stretcher (3002.4) [V p.30-1].
- Below that, none is required by IBC. Adding one changes accessibility: **every unit** on an elevator-served floor is then covered (section 6).
- Hoistway to reserve [T, unverified]: 8 ft 4 in × 7 ft outside car and shaft; lobby 5 × 5 ft clear in front [T].

## 6. Accessibility (three layers; apply the strictest that covers the unit)

### Who is covered
| Law | Trigger | Which units |
|---|---|---|
| Fair Housing Act, 24 CFR 100.201 and 100.205 | 4+ units in one building | with an elevator: all units; without: ground-floor units only [S] |
| IBC 1108.6 Type B | 4+ units [V p.11-8; S] | as FHA; without elevator, entrance floor only |
| IBC Type A | more than 20 units | 2%, at least 1 [V p.11-8]. (The vault note calls these "fully accessible"; for apartments they are Type A, not Accessible units [M].) |
| Illinois (EBA 410 ILCS 25, 71 Ill. Adm. Code 400) | "multi-story housing": building types like apartments and condos; the threshold of 4+ stories and 10+ units is **unverified** | 20% adaptable, spread over unit types [S]; other 4+ unit buildings follow the FHA Guidelines [S] |

**Multistory units** (townhouse style, two floors in the unit) in buildings without an elevator are not covered by FHA or Type B; with an elevator, the entry level must comply, with a usable bath or powder room there (1108.7.2) [M; one search summary was ambiguous]. Detached houses and duplexes are exempt [V p.11-1]. Illinois lets two-story units be left out if other units make up the 20% [S].

### Dimensions for covered units (FHA / Type B)
| Item | Value | Status |
|---|---|---|
| Entry door to the unit and common doors | 32 in clear (draw a 36 in leaf) | [M] |
| Doors inside the unit | FHA: 32 in nominal, a 34 in leaf; A117.1 Type B: 31¾ in clear | [S nominal; M] |
| Route through the unit | 36 in clear, no steps | [M] |
| Kitchen, between counters, appliances and walls | 40 in | [S] |
| U-shaped kitchen with sink or range at the base | 60 in across (or removable base cabinet) | [S] |
| Floor space at each appliance and fixture | 30 × 48 in | [S for lavatory; M others] |
| Bathroom | 30 × 48 in clear **outside the door swing** | [S] |
| Toilet centerline to side wall | 18 in (newer standards 16–18) | [S] |
| Vanity or toilet in the lavatory space | not allowed to intrude | [S] |
| Tub floor space | 30 × 60 in alongside | [M] |
| Lavatory centerline to side wall | 24 in (parallel approach) | [M] |
| Switches and outlets | 15–48 in high | [M] |
| Bath walls | blocking for grab bars | [S] |

**Type A** adds: 60 in turning circle or T in kitchen and bath, door swings clear of fixture floor space, 18 in wall space beside the latch on the pull side of doors [M].
**Common areas** (lobby, corridor, mail, trash, laundry, parking): 60 in turning space, 18 in pull-side and 12 in push-side latch clearance at doors, ramps 1:12 with 30 in rise per run (1010, 1012; A117.1 404) [ramp V p.10-26; others M].
**Parking:** 2%, at least 1 space accessible (1106.2) [V p.11-4]; size 8 ft stall plus 5 ft aisle, van 11 ft plus 5 ft, 98 in clear height [M].

## 7. Rooms, light, air
| Item | Value | Section / status |
|---|---|---|
| Habitable room | 70 sf, 7 ft wide (kitchens exempt [M]); one room in each unit 120 sf | 1208 [V p.12-5, 12-6] |
| Ceiling | 7 ft 6 in; 7 ft in baths, kitchens, halls | 1208.2 [V p.12-5] |
| Kitchen passage | 3 ft (40 in in covered units) | 1208.1 [V] |
| Studio (efficiency unit) | living room 190 sf or more, own sink, cooking, fridge, bath | 1208.4 [M] |
| Glass | 8% of floor area; openable 4% (or mechanical air and electric light) | 1204.2, 1202.5.1 [V p.12-3, 12-4] |
| Borrowed light | opening half the shared wall, at least 10% of the floor and 25 sf | [V p.12-3] |
| Yard for a required window | 3 ft up to 2 stories, +1 ft per story above; court 6 ft where windows face each other, 10 ft long | 1205 [V p.12-5] |
| Escape window (where required) | 5.7 sf (5 at grade), 24 in high, 20 in wide, sill 44 in max | 1031 [V p.10-50, 10-51] |
| Sill high above ground | over 6 ft drop: sill 36 in, or guard or stop | 1015.8 [V p.10-30] |
| Each unit | toilet, lavatory, tub or shower, kitchen sink; toilet 15 in to side, 21 in clear in front | ch. 29, 1209 [V p.29-4, 29-6] |
| Laundry | per unit, or shared: 1 washer per 20 units | IPC table 403.1 [M] |

## 8. Service spaces a plan needs
Only the mailbox and alarm items are rules; sizes are **[T], unsourced, to be replaced**.

| Space | Rule | Plan allowance |
|---|---|---|
| Mail | USPS STD-4C boxes near the entrance, in the lobby or vestibule, clear of door swings; parcel lockers 1 per 5 to 10 boxes (USPS publications differ) [S] | 1 ft of wall per 5 units, 4 ft clear in front [T] |
| Trash and recycling | enclosed room or screened area with a path to the alley or street; Chicago and town rules **not researched** | 6 × 8 ft up to 12 units [T]; 10 × 12 above [T] |
| Electric meters | grouped, reachable by the utility | 3 ft clear in front (NEC 110.26 [M]); 1 ft of wall per 2 meters [T] |
| Water service and sprinkler riser | room reached from outside or a common area | 6 × 8 ft [T] |
| Mechanical | per unit closet, or shared room | 3 × 6 ft per unit [T] |
| Entry lobby | accessible entrance | 6 × 8 ft minimum [T] |
| Smoke alarms | in bedrooms and outside them (907.2.11) [M] | no floor area |

## 9. IBC and Chicago side by side
Never merge these columns. Every Chicago cell needs checking at amlegal.

| Topic | 2021 IBC | Chicago Title 14B |
|---|---|---|
| Base | IRC for 1–2 units; IBC for 3+ | Own IBC-based code (2019 on) for all [S]; house and two-flat group R-5 [S] |
| One stair | 3 stories, 4 units a floor, 125 ft | Stricter [S]. 14B-10-1006 as summarized lists single-exit cases (direct exterior exit; or no more than 3 stories and 3 units), **logic not confirmed** [S]. A law firm reads it as two stairs for all residential buildings of 3 stories or more [S] |
| Proposed change | — | O2025-0017571: one stair up to about 5 stories with sprinklers; still pending in June 2026 coverage, later status unknown [S] |
| Sprinklers | all R | 13D for R-5 up to 45 ft [S]; for R-2 sources conflict ("all Group R" vs "4 or more units") [S] |
| Interior stair option | — | One-exit units of up to 1,600 sf on a second floor (2,000 sprinklered) for houses and townhouses [S] |

**ARLO default for Chicago:** **two stairs** for 4 or more units above one story, or 3 units at 3 or more stories (on a walk-up, a front stair and a rear porch stair), with "check 14B-10-1006".

## 10. Decision table (IBC, outside Chicago)
| Units | Stories | Code | Exits | Sprinklers | Elevator | Accessible units | Construction |
|---|---|---|---|---|---|---|---|
| 2 | 1–3 | IRC | 1 per unit | per local IRC | no | none | wood |
| 3 | 1–3 | IBC R-2 | 1 stair | 13R or 13 | no | none (under 4 units) | VB |
| 4+ | 1–3 | IBC R-2 | 1 stair if ≤4 units a floor and ≤125 ft, else 2 | 13R or 13 | no* | entrance-floor units Type B / FHA; 2% Type A over 20 units | VB |
| any | 4 | IBC R-2 | 2 | 13R or 13 | no* | same | VA |
| any | 5 | IBC R-2 | 2 | 13 (13R stops at 4) | yes | all units Type B / FHA | III or better; or VB/VA/III over one concrete parking story, counted from above it |
| any | 6+ | IBC R-2 | 2 | 13 | yes | all | steel, concrete, heavy timber (or podium) |

\* With 4+ units and the lowest unit floor above parking or otherwise above grade, that floor needs a ramp or elevator (FHA) [S].

## For the builder
Inputs each rule needs: `jurisdiction`, `units`, `unitsPerFloor`, `stories` (all above grade, parking included), `basement`, `storiesConnected` (what a shaft passes through, basement counted), `parkingStories`, `sprinkler` (13 or 13R), `hasElevator`. Keep limits in one table per jurisdiction.

### Must enforce (plan can test it; value from the vault's IBC read or seen in a search)
1. 3+ units sharing a building: use IBC R-2 rules; 1–2 units and townhouses up to 3 stories: IRC (101.2) [V].
2. **Outside Chicago only** (Chicago: D1). One stair only if `stories <= 3` (parking counted), `unitsPerFloor <= 4`, longest path from any point to the stair door `<= 125 ft`, sprinklered, and every bedroom has an escape window; otherwise 2 exits (1006.3.4) [V/S].
3. A unit with one door: gross area `<= 4,000 sf` and path before two choices `<= 125 ft` (1006.2.1) [V/S].
4. Two exits: distance between exit doorways `>= floor diagonal / 3` (1007.1.1) [V].
5. NFPA 13: a dead end longer than 2.5 × the corridor width is `<= 50 ft` (1020.5) [S]. With 13R use W2.
6. No exit path through a bedroom or bathroom (1016.2) [V].
7. Common stair clear width `>= 44 in`, or 36 in if occupant load served < 50 (floor areas above / 200); riser `<= 7 in`; tread `>= 11 in`; flight rise `<= 12 ft`; headroom `>= 80 in` (1011) [V].
8. Stairs stack: same footprint on every floor, continuing to grade and an exterior door (1023, 1028) [V for enclosure; stacking T].
9. Common corridor `>= 44 in`, or 36 in if under 50 occupants; hall in unit `>= 36 in` (1020.3) [V].
10. Egress door clear `>= 32 in` (1010.1.1) [V].
11. Stair and shaft walls drawn 1 hour if `storiesConnected <= 3`, 2 hours from 4, basement counted (713.4) [V]; unit separations 1 hour (420.2, 420.3) [V].
12. Openings per story, side and rear walls, by distance to the lot line (Table 705.8); none under 3 ft. **NFPA 13:** 3–5 ft 15%, 5–10 25%, 10–15 45%, 15–20 75%, 20+ free [V]. **NFPA 13R: do not use those.** Use 3–5 none [M], 5–10 10% [V], 10–15 15%, 15–20 25%, 20–25 45% [M], 25–30 70% [M], 30+ free [M].
13. Habitable room other than a kitchen `>= 70 sf` and `>= 7 ft` (kitchen exemption [M]); one room per unit `>= 120 sf`; ceiling `>= 7.5 ft` (7 ft bath, kitchen, hall); kitchen passage `>= 36 in` (1208) [V].
14. Glass `>= 8%` of floor area per habitable room, unless borrowed light rule met; half openable (1204.2, 1202.5.1) [V]. A window that counts faces a yard `>= 3 + max(0, stories - 2)` ft (1205) [V].
15. Escape window, where rule 2 applies: 5.7 sf (5 at grade), `>= 20 in` wide, `>= 24 in` high, sill `<= 44 in` (1031) [V].
16. Each unit has a toilet, lavatory, tub or shower and kitchen sink; toilet centerline `>= 15 in` from side, 21 in clear in front (ch. 29) [V].
17. `stories >= 5`: elevator (1009.2.1); `stories >= 4` with an elevator: car takes 84 × 24 in (3002.4) [V].
18. `units >= 4`: covered units (all with an elevator; else those on the **lowest floor that contains units**, even if that floor is above parking; skip multistory units without elevator) have kitchen clearance `>= 40 in`, U-shape with sink or range at the base `>= 60 in`, bath 30 × 48 in clear outside door swing, toilet centerline 18 in from side wall (24 CFR 100.205; IBC 1108.6) [V trigger; S dimensions].
19. Every covered unit has a step-free way from the sidewalk or parking to its floor (FHA Requirement 1) [S]. With 4+ units over parking, the lowest unit floor needs a ramp or elevator even at 3–4 stories; an elevator then covers every floor it serves.
20. Parking: `ceil(0.02 × spaces)`, at least 1, accessible (1106.2) [V]. It applies only where accessible, Type A or Type B units are required, so a three-flat may be exempt [M].
21. `units > 20`: `ceil(0.02 × units)` Type A units (1108.6) [V].
22. Story count limits: VB 3, VA 4, III 5; one concrete parking story may be left out of this count only (504.4, 510.4) [V].
23. NFPA 13R only if `stories <= 4`; else NFPA 13 (903.3.1.2) [V].

- D1 (generator default plus warning, conservative [S]). Chicago: draw two stairs for `units >= 4 && stories >= 2`, or `units >= 3 && stories >= 3`.

### Warn only (unverified, local or typical)
- W1. Two exits: travel `<= 250 ft` (1017.2) [M].
- W2. Dead end `<= 20 ft` with NFPA 13R (1020.5) [M].
- W3. Area per floor: VB 7,000 sf (13R) or 21,000 (13); VA 12,000 or 36,000 (506.2) [V for VB 13R; M rest].
- W4. Chicago: whenever D1 applies or one stair is drawn, warn "check 14B-10-1006" [S].
- W5. Chicago sprinkler threshold for small buildings (14B-9-903) unconfirmed [S].
- W6. Illinois adaptable units 20% where the building is "multi-story housing" (threshold unconfirmed) [S].
- W7. Doors in a covered unit `>= 31¾ in` clear; route `>= 36 in`; entry 32 in clear [M].
- W8. Common doors: 18 in latch side pull, 12 in push; 60 in turning space (A117.1 404, 304) [M].
- W9. Landings at least stair width; doors into corridor take no more than half its width (1011.6, 1005.7.1) [M].
- W10. Studio living room `>= 190 sf` (1208.4) [M].
- W11. Draw wall thicknesses from section 4 [T].
- W12. Reserve mail, trash, meter, riser and mechanical spaces from section 8; a missing one is a note, not a failure [T].
- W13. Type A turning space and clearances [M].
- W14. Local amendments, including single-stair laws, may change rules 2, 11, 22.

### Out of scope
Structural design; fire-rated assembly listings and penetrations; fire alarm, standpipes, smoke control; sprinkler hydraulics; acoustic testing; energy code; plumbing, electrical and mechanical design; elevator equipment; site grading and accessible-route slopes beyond step-free entry; mixed-use occupancy separation; podium design (510.2); high-rise rules (top floor over 75 ft, 403); zoning (see [[Chicago zoning RS-3 and RT-4]]).

## Differences from what ARLO has now
- `mfCode()` in `index.html` tests the 125 ft limit against the building's length (`run`). The limit is the walking distance from the farthest point of a unit to the stair door, on each floor.
- `mfCode()` counting parking in the one-stair test and leaving it out of the wood construction type is correct.
- `mfCode()` does not look at sprinkler type, jurisdiction (Chicago) or accessible units.
- [[Apartment building code basics]]: the window percentages assume NFPA 13; "7,000 sf a floor" for VB is the 13R or unsprinklered figure [M].
- The vault IBC note calls the 2% units over 20 "fully accessible"; for apartments they are Type A [M].

## Sources
- [[International Building Code 2021]], [[International Residential Code 2021]], [[Apartment building code basics]], [[Illinois residential code basics]]
- Single exit table as reproduced by Seattle (https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleBuildingCode/2021SBCChapter10.pdf) and Austin (https://services.austintexas.gov/edims/document.cfm?id=447830), search summaries
- HUD Fair Housing Act Design Manual (https://www.huduser.gov/portal/publications/pdf/fairhousing/fairch7.pdf), 24 CFR 100.205 (https://www.ecfr.gov/current/title-24/subtitle-B/chapter-I/part-100/subpart-D/section-100.205), search summaries
- Illinois Environmental Barriers Act (https://www.ilga.gov/legislation/ilcs/ilcs3.asp?ActID=1519&ChapterID=35), search summary
- Chicago: 14B-10-1006 (https://codelibrary.amlegal.com/codes/chicago/latest/chicago_il/0-0-0-2664639); single-stair proposal (https://blockclubchicago.org/2026/06/04/is-one-way-out-enough-city-considers-building-code-change-to-address-housing-shortage/); search summaries
- ICC 2021 training slides on sprinklers and separations; USPS PO-632 (https://about.usps.com/handbooks/po632.pdf), search summaries
