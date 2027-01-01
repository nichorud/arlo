---
type: code
tags: [code, zoning, multifamily]
retrieved: 2027-01-01
status: working summary, verify before relying on it
---
# Multifamily: zoning and laws

What decides which multifamily building a US lot may carry. Building code (stairs, elevator, side yards for windows) is in [[Apartment building code basics]].

## How each value was read

| Mark | Meaning |
|---|---|
| [P-old] | Primary text, but an old copy of the Chicago Zoning Ordinance (dated 2007 to 2010). Later amendments are not in it. |
| [S] | Secondary: a web search summary or third-party page. The source page was not opened. |
| [T] | Typical, ARLO's own judgment. No source. |
| [U] | Unverified: recalled or garbled. Do not code it as fact. |

The network of the research session did not allow codelibrary.amlegal.com (the current Chicago code), ilga.gov or iccsafe.org, and chicago.gov refused one download. Nothing current was read from an official page.

Chicago source [CZO]: https://s3.amazonaws.com/second-city-zoning/Chicago-Zoning-Ordinance.pdf. Current text, to check: https://codelibrary.amlegal.com/codes/chicago/latest/chicagozoning_il/0-0-0-48935

## Things the app now gets wrong
- The Chicago preset's `rp: 0.28` is the rear setback for **detached houses**. Apartment buildings in R districts need 30% of depth, at most 50 ft (17-2-0306-B, C) [P-old].
- The preset's 15 ft front matches RT and RM (15 ft or 12% of depth, whichever is less), not RS-3 (20 ft or 16%) (17-2-0305-A) [P-old]. The table in `vault/Code/Chicago zoning RS-3 and RT-4.md` gives RS-3 as "20 ft or the block average"; the old text gives those as two alternatives, the builder's choice.
- Units come only from floor area. Lot area per unit usually limits first in Chicago.
- Parking 0.5 per unit is no single Chicago rule (see Parking).

## Chicago: residential districts
All [P-old], chapter 17-2.

Uses (17-2-0207, page 2-3): two-flat by right in RS3 and every RT and RM, not RS1 or RS2. Townhouse and multi-unit (3+) by right in RT3.5 and up, **not in any RS**.

| District | Min lot sf (0301) | Lot sf per unit: dwelling / efficiency / SRO (0303) | FAR (0304) | Height ft (0311) | Rear yard open space: sf per unit / % of lot, larger; min side ft (0307) |
|---|---|---|---|---|---|
| RS1 | 6,250 | 6,250 | 0.50 | 30 | 400 / 6.5; 20 |
| RS2 | 5,000 | 5,000 | 0.65 | 30 | 400 / 6.5; 20 |
| RS3 | 2,500 | 2,500 | 0.90 | 30 (house) | 225 / 6.5; 15 |
| RT3.5 | 2,500 | 1,250 | 1.05 | 35 | 100 / 6.5; 12 |
| RT4 | 1,650 | 1,000 / 1,000 / 500 | 1.20 | 38 | 65 / 6.5; 12 |
| RM4.5 | 1,650 | 700 / 700 / 500 | 1.70 | 45 if frontage under 32, else 47 | 50 / 6.5; 10 |
| RM5 | 1,650 | 400 / 400 / 200 | 2.00 | 45 / 47 as above | 36 / 5.25; 10 |
| RM5.5 | 1,650 | 400 / 400 / 200 | 2.50 | 47 if frontage 75 or less, else 60 | none; 36 sf open space per unit (0308) |
| RM6 | 1,650 | 300 / 135 / 135 | 4.40 | no fixed limit (tall: Planned Development) | as RM5.5 |
| RM6.5 | 1,650 | 300 / 135 / 135 | 6.60 | as RM6 | as RM5.5 |

- RS3 exception (17-2-0303-B): 1,500 sf per unit where 60% or more of the lots on that side of the block hold buildings with more than one unit; allows a two-unit building only. Without it a 25 × 125 ft lot (3,125 sf) holds **one** unit in RS3.
- Rounding: whole units, rounded down (17-17-0304 gives 3,125 / 1,000 = 3).
- RT4A: RT4 with at most 19 units and at least 33% accessible units gets FAR 1.5 and 42 ft.
- Average unit size at least 500 sf of residential floor area per unit (17-2-0312). Efficiencies at most 20% of units in RT4, RM4.5, RM5; 25% RM5.5; 30% RM6 (17-2-0313).
- Ground-floor accessible units are exempt from FAR in RS3 and RT4 (17-2-0304-D); the 2022 Connected Communities ordinance extended this to lot area per unit and RT3.5 [S: https://www.chicago.gov/content/dam/city/sites/etod/Pdfs/CCO-Full-Explainer.pdf]. It also bars new two-flats in RM and new detached houses in RT and RM in some transit areas [S].

### Setbacks (apartment buildings)
| Side of lot | Rule | Section |
|---|---|---|
| Front, RT and RM | 15 ft or 12% of depth, whichever is less; or the average of the 2 lots on each side, at most 20 ft | 17-2-0305 |
| Front, RS | 20 ft or 16% of depth, whichever is less; or the same average | 17-2-0305 |
| Rear | 30% of depth or 50 ft, whichever is less (24% for the 33%-accessible, up to 19 unit case) | 17-2-0306 |
| Sides, RT3.5 to RM5.5 | both together 20% of width; each at least 2 ft or 8% of width, whichever is greater; none need exceed 5 ft | 17-2-0309-A |
| Sides, RM6, RM6.5 | none up to 50% lot coverage; above that 10% of width or height, at most 20 ft | 17-2-0309-A |

All [P-old]. Height of pitched roofs is to mid-roof, flat roofs to the underside of the top ceiling joists (17-17-0311). A 2025 ordinance in force 1 April 2026 also changed ground-floor unit and setback-encroachment text [S: https://files.amlegal.com/pdffiles/Chicago/32815.pdf]; check it.

## Chicago: business and commercial districts (B, C)
All [P-old], chapter 17-3. The number after the dash sets the bulk (B2-3 is "dash 3").

Units above the ground floor: by right in B1, B2, B3, C1, C2; not in C3. Units on the ground floor: by right in B2; special use in B1, B3, C1, C2 (17-3-0207, page 3-4). Pedestrian streets add ground-floor limits.

| Dash | Lot sf per unit: dwelling / efficiency / SRO (0402) | FAR (0403) | Efficiencies max (0410) |
|---|---|---|---|
| 1 | 2,500 / 2,500 / none | 1.2 | 10% |
| 1.5 | 1,350 / 1,350 / none | 1.5 | 15% |
| 2 | 1,000 / 700 / 700 | 2.2 | 20% |
| 3 | 400 / 300 / 200 | 3.0 | 20% |
| 5 | 200 / 135 / 100 | 5.0 | 30% |

**Transit bonus, not modelled.** The 2022 Connected Communities ordinance gives lower lot area per unit (and related bulk) bonuses near transit (1/2 mile of rail, 1/4 mile of listed bus lines) in dash-3 districts, tied to on-site affordable units; the 2025 parking ordinance lets B-3 and C-3 projects that must comply with ARO take it by right [S: https://www.chicago.gov/content/dam/city/sites/etod/Pdfs/CCO-Full-Explainer.pdf, https://www.thompsoncoburn.com/insights/chicago-eliminates-parking-requirements-unlocks-certain-density-bonuses-with-new-ordinance/]. Figures were not obtained, so the tables show base values only and may understate a transit site.

Height ft (17-3-0408), with / without ground-floor commercial space:

| Dash | frontage 25 or less | over 25, under 50 | 50 to 99.9 | 100 or more |
|---|---|---|---|---|
| 1, 1.5 | 38 / 38 | 38 / 38 | 38 / 38 | 38 / 38 |
| 2 | 47 / 45 | 50 / 45 | 50 / 45 | 50 / 45 |
| 3 | 50 / 50 | 55 / 50 | 65 / 60 | 65 / 60 |
| 5 | 50 / 50 | 55 / 50 | 70 / 65 | 80 / 75 |

- Front: none, unless the lot abuts an R lot on the same street: then half that lot's front yard (0404).
- Rear: 30 ft on floors with dwellings. Floors without: none, or 16 ft against an R rear line (0405).
- Sides: none, unless abutting R: then the R district's side setback (0406).
- Average unit at least 500 sf (0409).

## Chicago: parking
- Old base rule (17-10-0207) [P-old]: multi-unit 1 space per unit (R, and B/C dash 1 to 3); two-flat 1.5 per unit in RS3, 1 in RT and RM, none on a lot of record 33 ft wide or less without an improved alley. Government-subsidized units 0.33 to 1.
- **Transit-served locations, since 2025:** ordinance O2025-0015577, adopted 16 July 2025, in force about September 2025, lets projects outside downtown (D) districts provide no parking [S: https://www.taftlaw.com/news-events/law-bulletins/chicago-eliminates-parking-requirements-for-transit-served-locations/]. Transit-served: within 1/2 mile (2,640 ft) of a CTA or Metra rail station, or 1/4 mile (1,320 ft) of certain bus corridors [S]. One summary says a site that qualifies only through Metra still needs an administrative approval to cut more than half [S].
- **State law over it:** below.

## Illinois state law
- **People Over Parking Act**, Public Act 104-0457 (SB 2111), in force 1 June 2026. No town may require car parking for a development within **1/2 mile of a public transportation hub** or **1/8 mile of a corridor**. Hub: a rail station, a ferry terminal with transit, or a crossing of bus routes running 15 minutes or better combined at peak. Corridor: a street with bus service that frequent. Hotels and some approved planned developments are excluded; bicycle parking may still be required. [S: https://www.ilga.gov/Documents/Legislation/PublicActs/104/PDF/104-0457.pdf, seen as a search summary]
- **No statewide missing-middle law.** The 2026 BUILD zoning proposal did not pass [S: https://www.wjbc.com/2026/06/12/despite-builds-failure-housing-advocates-celebrate-legislative-wins/]. Do not add units to an Illinois lot on state grounds.

## Chicago: added dwelling units (ADU)
Ordinance SO2024-0008918, passed 25 September 2025, in force 1 April 2026 [S: https://www.chicago.gov/city/en/sites/additional-dwelling-units-ordinance/home/requirements.html]:
- Conversion units and coach houses by right in RT, RM, B1 to B3, C1, C2, and in designated "ADU-allowed" RS areas. Other RS areas only by aldermanic opt-in.
- A coach house holds one unit. Some RS areas cap new units per block per year (RS-1: 1, RS-2: 2, RS-3: 3). Owner occupancy can apply for a detached house.
- Sources disagree on whether one lot may have both a coach house and a conversion unit. The number of conversion units per building size, coach house dimensions and building age were not verified: leave ADUs out of the unit count and show them as "may be possible".

## Chicago: affordable units (ARO, MCC 2-44-085)
- Applies to **10 or more units** AND one of: a Council-approved zoning change that raises density or newly allows homes, city land, city money, or a downtown planned development [S: https://www.chicago.gov/city/en/sites/affordable-requirements-ordinance/home/for-developers.html]. **A by-right building with none of these owes nothing.**
- Set-aside [S]: rental 10% in low-moderate income areas, 20% in downtown, inclusionary and community preservation areas, at 60% of area median income on average; for-sale differs. Part may be paid as a fee, re-indexed yearly (2026: $66,529 to $232,852 per unit depending on area) [S: https://www.chicago.gov/content/dam/city/sites/affordable-requirements-ordinance/5.%202021%20ARO%20In-lieu%20Fee%20Table%20effective%20January%201,%202026.pdf].
- Design effect: none on the shell. Flag it; don't change the plan. Condo or rental changes the percentages, not the zoning envelope.

## Design laws
- **Fair Housing Act** (federal), buildings first occupied after 13 March 1991 [S: https://www.huduser.gov/portal/publications/pdf/fairhousing/fairch1.pdf; 24 CFR 100.205]:
  - 4 or more units with an elevator: every unit is covered.
  - 4 or more units without one: ground-floor units only.
  - Townhouse units of two or more floors are not covered unless served by an elevator.
  - Covered units need an accessible entrance and route, usable doors, reachable switches and outlets, reinforced bathroom walls, and usable kitchens and baths. (List from general knowledge [U]; dimensions not checked.)
- **Illinois Environmental Barriers Act** (410 ILCS 25): multi-story housing needs accessible common areas and adaptable units; 20% adaptable units spread through the building is treated as compliance [S: https://law.justia.com/codes/illinois/2015/chapter-410/act-410-ilcs-25/]. The unit count at which it starts (commonly 4) was not confirmed.
- Chicago has its own accessibility chapter (14B-11): not checked.
- ARLO: 3 units is below the federal threshold; 4 is not. Say so at 4.

## Illinois towns other than Chicago
No town below was read from its current code. Label all of them "assumed, check with the town".

| Town | What was seen | Mark |
|---|---|---|
| Evanston | R4: 35 ft, 2.5 stories, 40% coverage. R5: 50 ft, 45%. R6: 85 ft, 50%. R5/R6 lot area seems to be 5,000 sf for the first four units, then 400 sf each. City source: "R4-R6 district regs, rev. April 2026" on cityofevanston.org. A new zoning code is being drafted. | S; lot area U |
| Oak Park | Multifamily district R-7, height 45 ft; changes proposed in July 2026. Ordinance: oak-park.us, amended through 24 March 2026. | S/U |
| Naperville | A multi-family rule of 2,150 sf of lot per unit, district not identified. | U |
| Champaign | 1,800 sf of lot per unit in one configuration (municode, ch. 37). | U |
| Rockford | R-3, R-4: side setback grows 1 ft per 4 ft of height above 25 ft. | S |
| Berwyn, Springfield, Peoria | Nothing usable. | T |

## Missing-middle state laws
"Direct" means the state rule governs even where the town has not rewritten its code; most work through town code with a deadline. In all, check local maps, hazard areas, historic districts and sewer and water.

| Place | Law | Where it applies | Allows on a house lot | Dates | Mark and source |
|---|---|---|---|---|---|
| Oregon | HB 2001 (2019), ORS 197A.420; HB 2138 (2025) | cities 25,000+ and Portland Metro; 2,500 to 25,000 | large: duplex, triplex, fourplex, townhouses, cottage cluster (3- and 4-plex may depend on lot size, thresholds not checked); small: duplex | in force; 2025 changes phase in, rules due by 2028 | S, https://oregon.public.law/statutes/ors_197A.420 |
| Washington | HB 1110 (2023), RCW 36.70A.635 | cities 75,000+ | 4 units; 6 near a major transit stop or with 2 affordable | deadlines tied to each city's plan update | S, https://app.leg.wa.gov/RCW/default.aspx?cite=36.70A.635 |
| | | 25,000 to 75,000 | 2; 4 near transit or with 1 affordable | | S |
| | | certain smaller cities | 2 | | S |
| | HB 1110 parking | within 1/2 mile of a major transit stop | no parking required for middle housing | | S |
| | SB 5184 (2025) | cities 50,000+ (smaller ones later, U) | at most 0.5 space per multifamily unit, 1 per house; none for units under 1,200 sf | act in force 27 July 2025; cities comply about January 2027 | S, https://lawfilesext.leg.wa.gov/biennium/2025-26/Pdf/Bills/Session%20Laws/Senate/5184-S.SL.pdf |
| California | SB 9 (2021), Gov. Code 65852.21 | single-family zones, urban areas | 2 units (up to 4 with a lot split); side and rear setbacks at most 4 ft; units of at least 800 sf can't be barred; at most 1 space per unit, none near transit | in force since 2022 | S, https://www.hcd.ca.gov/sites/default/files/docs/planning-and-community/lot-splits-and-duplexes-sb-9.pdf |
| | SB 79 (2025) | within 1/2 mile of major transit in counties with 15+ rail stations | mid-rise apartments, about 4 to 9 stories by transit tier; cities may substitute an approved plan | 1 July 2026 | S, https://www.hklaw.com/en/insights/publications/2025/10/california-gov-gavin-newsom-signs-sb-79 |
| | AB 2097 (2022), Gov. Code 65863.2 | within 1/2 mile of a major transit stop | no parking minimum for housing or commercial development of any kind (EV and accessible spaces may still be asked; a city can override with written findings) | since 1 January 2023 | S, https://www.hcd.ca.gov/sites/default/files/docs/planning-and-community/min-parking-requirements-ab-2097.pdf |
| | SB 684, SB 1123 | some multifamily and vacant small lots | up to 10 homes | | S |
| Montana | SB 323 (duplex), SB 528 (ADU), SB 245 (homes in commercial zones) | cities 5,000+ | duplex wherever a house is permitted | 2023; injunction lifted by the Supreme Court, September 2024 | S, https://www.ktvh.com/news/montana-supreme-court-overturns-lower-court-lets-zoning-laws-take-effect |
| Arizona | HB 2721 (2024), ARS 9-462.13 | cities 75,000+ | duplex to fourplex and townhouses on single-family lots **only within 1 mile of the central business district**, and on at least 20% of new developments over 10 contiguous acres; at most 1 parking space per unit | by 1 January 2026 | S, https://www.azleg.gov/ars/9/00462-13.htm |
| Maine | LD 2003 (2022); LD 1829 (2025) | all towns | at least 3 units per residential lot; 4 in growth areas or with public water and sewer; there, min lot at most 5,000 sf and 1,250 sf per unit for the first four | LD 2003 2022-2023; LD 1829 1 July 2026 (council towns) or 1 July 2027 | S, https://www.maine.gov/moca/sites/maine.gov.moca/files/Housing%20Legislation%20Guidance%20March%202026%20Final.pdf |
| Vermont | Act 47 (2023), 24 V.S.A. 4412 | areas with public sewer and water | 3- and 4-unit buildings permitted (duplex wherever a house is, U); at least 5 units an acre | 4412 changes 1 December 2024 (a summary says July 2023) | S, https://legislature.vermont.gov/Documents/2024/Docs/ACTS/ACT047/ACT047%20As%20Enacted.pdf |
| Texas | SB 840 (2025) | large cities in large counties (believed 150,000+ in 300,000+, U) | **not house lots**: 3+ unit and mixed-use buildings by right in office, commercial, retail, warehouse zones; height floor 45 ft. Also believed: 36 units an acre, parking at most 1 per unit, setbacks at most 25 ft (U) | 1 September 2025 | S, https://www.haynesboone.com/news/alerts/texas-senate-bill-840-by-right-multifamily-development-now-in-effect |
| | SB 15 (2025) | same kind of cities, new subdivisions | small **single-family** lots (3,000 sf), not multifamily | 2025 | S |
| Minnesota | none statewide; the 2026 Starter Homes Act failed | | | | S, https://hoaweekly.com/minnesota-latest-starter-homes-act-voted-down-in-committee/ |

Reported for 2026 but only in blogs, so not to be coded: Indiana HB 1001 (duplex by right), Virginia SB 74 (up to fourplex), Idaho SB 1354 (ADU), Colorado HB26-1001 (homes on institution land). New Hampshire and other states were not researched.

## City rules behind the other presets
| City | What was seen [S] | Source |
|---|---|---|
| Minneapolis | up to 3 units on interior lots (Interior 1, 1 to 2.5 stories); no parking minimums since 2021 | minneapolismn.gov Built Form Overlay District Handbook, March 2026; amendments of August 2026 not read |
| Seattle | 4 units on residential lots, 6 near transit or with 2 affordable; interim from 30 June 2025, permanent 21 January 2026 | https://www.dwt.com/blogs/land-use-development/2025/07/seattle-middle-housing-ordinance-120969 |
| Austin | 3 units on SF-1, SF-2, SF-3 lots (HOME, December 2023); parking minimums removed 2023 | https://communityimpact.com/austin/south-central-austin/government/2023/12/07/austin-council-oks-phase-1-of-home-plan-allowing-up-to-3-homes-on-single-family-lots/ |
| Denver | parking minimums removed August 2025 | https://www.denvergazette.com/2025/08/05/denver-ditches-minimum-vehicle-parking-requirements-bd216dd0-81f9-443f-8e94-68e1ba84a1fd/ |
| Los Angeles, Phoenix | state laws above (Phoenix: the four-unit right applies only near downtown or in large new developments) | |
| Boston, Philadelphia, Atlanta, Nashville, Kansas City, New Orleans | not researched; preset values are unsourced | |

## A town where nothing is known
All [T], a plain low-rise multifamily district: 2,000 sf of lot per unit, FAR 1.0, 35 ft, front 25 ft, sides 5 ft (10 ft from three stories), rear 25 ft, 1.5 spaces per unit, lot coverage 45%. Real towns vary widely, and many allow no apartments on a given lot at all.

## Construction cost, small multifamily
Read from search summaries only, as in [[Construction cost]].

| Figure | $ per sf | Area | What it is | Source |
|---|---|---|---|---|
| ICC Building Valuation Data, August 2026, R-2, type VB | 159.71 | national | permit valuation of **gross** area; ICC says it is for fees, not estimating; no land | https://www.iccsafe.org/wp-content/uploads/BVD-BSJ-AUG2026.pdf |
| same, type VA | 167.24 | national | as above | same |
| RSMeans model, apartment 4 to 7 stories, Q3 2026 | 267.75 | national (Dallas 220.96, New York 356.16) | model estimate, as reported from Building Design+Construction, 15 September 2026 | article not opened; seen at https://buildermuse.com/residential/podium-apartment-construction-cost-2026/ |

Town websites seem to show other figures, but this is inferred from the arithmetic to be no conflict: the Milpitas copy is the ICC row times 1.242 (a local multiplier), and the 213.72 in the Dagsboro copy looks like the neighbouring row of the same table.

Proposed rates [T]: 3 to 4 story wood walk-up, per **gross** sf, land excluded: low 170, middle 220, high 300. Regional factor: the division median in [[Construction cost]] divided by 166 (borrowed from single-family, so an approximation). Type VA or over a concrete garage: upper half. Parking, site work and fees are not priced separately.

## For the builder

### District values to type in
`lapu` = [dwelling, efficiency, SRO] lot sf per unit. `use` = most units the type permits (99 = no type limit). Values are from the old copy: show "check the current code".

```js
const CHI_MF={
 RS1:  {minLot:6250, use:1, side:{total:.30,min:'max(5,.10*W)'}, lapu:[6250],          far:0.50, ht:30, front:'rs', openRY:[400,.065,20]},
 RS2:  {minLot:5000, use:1, side:{total:.30,min:'max(4,.10*W)'}, lapu:[5000],          far:0.65, ht:30, front:'rs', openRY:[400,.065,20]},
 RS3:  {minLot:2500, use:2, side:{total:.20,min:'max(2,.08*W)'}, lapu:[2500],          far:0.90, ht:30, front:'rs', openRY:[225,.065,15], lapuBlock:1500},
 'RT3.5':{minLot:2500, use:99, lapu:[1250],       far:1.05, ht:35, openRY:[100,.065,12]},
 RT4:  {minLot:1650, effMax:.20, use:99, lapu:[1000,1000,500],far:1.20, ht:38, openRY:[65,.065,12]},
 'RM4.5':{minLot:1650, effMax:.20, use:99, lapu:[700,700,500],far:1.70, ht:[45,47], htW:32, openRY:[50,.065,10]},
 RM5:  {minLot:1650, effMax:.20, use:99, lapu:[400,400,200],  far:2.00, ht:[45,47], htW:32, openRY:[36,.0525,10]},
 'RM5.5':{minLot:1650, effMax:.25, use:99, lapu:[400,400,200],far:2.50, ht:[47,60], htW:75.01, openPerUnit:36},
 'RM6':{minLot:1650, effMax:.30, use:99, lapu:[300,135,135],  far:4.40, ht:null, openPerUnit:36},
 'RM6.5':{minLot:1650, use:99, lapu:[300,135,135],  far:6.60, ht:null, openPerUnit:36}};
// effMax = largest share of efficiencies (RM6.5: not stated in the text read)
// RS side rows are the detached-house rule; using RS3's for a two-flat is an assumption
// RM6, RM6.5 sides: 0 if coverage <= 50% or abutting street/alley, else each min(20, max(.10*W, .10*height))
// ht pairs: ht[0] below htW ft of frontage, ht[1] at or above it. RS3 height is the house limit; two-flat limit not stated.
// front: 'rs' = min(20,.16*D); otherwise min(15,.12*D)
// rear = min(50,.30*D); sides (RT3.5..RM5.5): total = min(.2*W,10), each >= min(5,max(2,.08*W))

const CHI_BC={ // business/commercial, keyed by dash number
 '1':  {lapu:[2500,2500],     far:1.2, htC:[38,38,38,38], ht:[38,38,38,38], eff:.10},
 '1.5':{lapu:[1350,1350],     far:1.5, htC:[38,38,38,38], ht:[38,38,38,38], eff:.15},
 '2':  {lapu:[1000,700,700],  far:2.2, htC:[47,50,50,50], ht:[45,45,45,45], eff:.20},
 '3':  {lapu:[400,300,200],   far:3.0, htC:[50,55,65,65], ht:[50,50,60,60], eff:.20},
 '5':  {lapu:[200,135,100],   far:5.0, htC:[50,55,70,80], ht:[50,50,65,75], eff:.30}};
// height index by frontage: <=25, <50, <100, >=100; htC = with ground-floor commercial space
// front 0, side 0 (unless next to R), rear 30 on floors with homes; no ground-floor homes except B2 (else special use); C3: no homes
```

```js
const GENERIC={lapu:[2000],far:1.0,ht:35,front:25,side:5,side3st:10,rear:25,park:1.5,cover:.45}; // all typical
// units = units per house lot; status 'confirm' = eligibility or local standards not checked
const STATE_MM=[
 {st:'OR',pop:[25000,null],units:4,note:'or in Portland Metro; 3-4 may depend on lot size',from:'2022 (not checked)',status:'confirm'},
 {st:'OR',pop:[2500,24999],units:2,status:'confirm'},
 {st:'WA',pop:[75000,null],units:4,unitsTransit:6,alsoTransitUnitsIf:'2 affordable',status:'confirm'},
 {st:'WA',pop:[25000,74999],units:2,unitsTransit:4,alsoTransitUnitsIf:'1 affordable',status:'confirm'},
 {st:'CA',pop:[0,null],units:2,cond:'single-family zone, urban area',from:'2022-01-01',status:'confirm'},
 {st:'MT',pop:[5000,null],units:2,from:'2023, enforceable since 2024-09',status:'confirm'},
 {st:'AZ',pop:[75000,null],units:4,cond:'only within 1 mi of central business district, or 20% of new 10+ acre projects',from:'2026-01-01',status:'confirm'},
 {st:'ME',pop:[0,null],units:3,unitsGrowthArea:4,from:'2026-07-01 or 2027-07-01',status:'confirm'},
 {st:'VT',pop:[0,null],units:4,cond:'public sewer and water',from:'2024-12-01',status:'confirm'}];
// IL, MN: none. TX SB 840: commercial zones only, never a house lot.
```

`GENERIC` differs from the app's existing `us` preset (40 ft, 1 space, 20 ft rear). Both are unsourced. Suggested: keep the preset so the two screens agree, and take only `lapu`, `cover` and `side3st` from `GENERIC`.

### How many units may this lot have
1. **District.** Take the lot's real district if known. Otherwise the preset (Chicago flats: RT4) or the generic town, labelled "assumed".
2. **Is the type allowed?** RS1/RS2: a house only. RS3: two units at most. C3: none.
3. **By lot area:** all full dwellings: `floor(lotSf / lapu[0])`. Mixed unit types: `sum(count_i * lapu_i) <= lotSf` (order dwelling, efficiency, SRO), with efficiencies within `effMax`. RS3: 1,500 only if the user says the block is mostly multi-unit, and then at most 2. Also respect `minLot` (a lot of record may still hold a house).
4. **By floor area:** `floor(min(FAR*lotSf, what the envelope holds by floor) * efficiency / unitSize)`, and never more than `floor(residentialGross / 500)`.
5. **Local count** = the smallest of steps 2 to 4. Report which one limits.
6. **State path** (`STATE_MM`; `status:'confirm'` rows only ever *say* "may allow"), only if the lot's state, city size and transit distance are known: compute it separately and take it if higher. Never add it to the local count. If eligibility is unknown, say "state law may allow up to N here".
7. **ADUs:** not counted; mention.
8. **Parking:** required = 0 inside the Illinois or Chicago transit areas, California within 1/2 mile of major transit (AB 2097), Washington middle housing within 1/2 mile of a major transit stop, Austin, Denver, Minneapolis; Washington cities under SB 5184 at most 0.5 per multifamily unit; else the district or preset ratio, rounded up. If it does not fit, report the shortfall as its own line.
9. **Open space:** rear yard open space = `max(units*sf, pct*lotSf)`, on the ground behind the building, not counting parking.
10. **Flags:** at 4 or more units, Fair Housing Act design rules. In Chicago at 10 or more units, "affordable units are required if the project needs a rezoning, city land or city money".

Checks (lot area and FAR only, before the envelope is checked; 82% efficiency, 850 sf units, 125 ft deep):

| Lot | RS3 | RT4 | RM5 |
|---|---|---|---|
| 25 ft (3,125 sf) | 1 (2 on a multi-unit block) | 3 (lot area) | 6 (floor area: 6,250 sf) |
| 50 ft (6,250 sf) | 2 (lot area) | 6 (lot area) | 12 (floor area: 12,500 sf) |

### Label "assumed, check with the town"
- Every district the app picked without the lot's zoning, and every Chicago value until checked against the current code.
- All Illinois suburb and downstate presets, all non-Illinois preset numbers, the generic town.
- Parking when transit distance was not measured.
- Any state-law unit bonus.
- Costs: "rough range, not a bid".
- Block conditions: RS3 1,500 sf rule, average front setback, ADU areas.
