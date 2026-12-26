---
type: code
basis: Chicago Zoning Ordinance, Chapter 17-2
status: verify against the current ordinance table before using
tags: [code, zoning, chicago]
---
# Chicago zoning RS-3 and RT-4

The districts most Chicago houses and flats sit in. ARLO's Chicago preset uses these.

> These values are a working summary. Confirm each one in Chapter 17-2 of the [[Chicago Zoning Ordinance]] (the bulk and density table) before relying on it.

| District | Use | Lot area per unit | FAR | Max height |
|---|---|---|---|---|
| RS-1 | detached houses | 6,250 sf | 0.5 | 30 ft |
| RS-2 | detached houses | 5,000 sf | 0.65 | 30 ft |
| RS-3 | houses and two-flats | 2,500 sf | 0.9 | 30 ft |
| RT-4 | two-flats, townhouses, small apartments | 1,000 sf | 1.2 | 38 ft |

## Setbacks (RS-3)
- **Front:** 20 ft or the average of the block, whichever is less.
- **Sides:** combined 20% of lot width, each at least 2 ft or 8% of the width, whichever is greater (17-2-0309-A). On a 25 ft lot that is about 2 ft + 3 ft.
- **Rear:** 28% of lot depth. On a 125 ft lot that is 35 ft. ARLO works it out from each lot's depth (`rp` in the preset), at most 50 ft (17-2-0306-B).
- **Rear-yard open space** is also required.

## How height is measured
- Gable, hip, mansard and gambrel roofs: from grade to the mean level between eaves and ridge. Flat roofs: to the underside of the top floor's ceiling joists (17-17-0311-A). ARLO uses the first rule (`mid` in the preset); flat roofs are still measured to the top of the parapet, which is stricter.
- Read in the copy of the ordinance at https://s3.amazonaws.com/second-city-zoning/Chicago-Zoning-Ordinance.pdf (dated 2007 to 2010). Check the current text before a permit.

## Standard lot
- 25 × 125 ft (sourced: [[Greystone design guidelines]] p. 3).

## ARLO preset
`C[0]` in `index.html`: lot 25 × 125, setbacks 15 / 10% of the width on each side, at least 2 ft / 28% of depth, FAR 0.9 (house) and 1.2 (flats), heights 30 and 38 ft. Update it from this note.
