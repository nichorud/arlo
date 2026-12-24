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
- **Sides:** combined about 20% of lot width, each at least 2 ft. On a 25 ft lot that is about 2 ft + 3 ft.
- **Rear:** 28% of lot depth. On a 125 ft lot that is 35 ft. ARLO works it out from each lot's depth (`rp` in the preset), at most 50 ft (from memory of 17-2, not checked against the ordinance).
- **Rear-yard open space** is also required.

## Standard lot
- 25 × 125 ft (sourced: [[Greystone design guidelines]] p. 3).

## ARLO preset
`C[0]` in `index.html`: lot 25 × 125, setbacks 15 / 10% of the width on each side, at least 2 ft / 28% of depth, FAR 0.9 (house) and 1.2 (flats), heights 30 and 38 ft. Update it from this note.
