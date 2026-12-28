---
type: code
basis: 2021 International Building Code (IBC)
tags: [code, multifamily]
---
# Apartment building code basics

For ARLO's multifamily buildings (three units or more). Houses use [[Illinois residential code basics]]. All numbers come from [[International Building Code 2021]]; the page is given there. Chicago has its own code: check it.

| Stories | Lightest construction | Stairs | Elevator |
|---|---|---|---|
| 1 to 3 | wood frame | 1, if no more than 4 units a floor and 125 ft to the exit; else 2 | not required |
| 4 | wood frame, 1-hour | 2 | not required for getting out; the upper units can't be reached step-free without one |
| 5 | wood inside masonry or treated walls | 2 | required |
| 6 and up | steel, concrete or heavy timber | 2 | required |

A concrete parking story below can be counted apart (IBC p. 5-15, 5-16).

- **Side yard for windows:** 3 ft up to two stories, 1 ft more for each story above. Four stories: 5 ft.
- **Share of side wall that may be window:** 15% from 3 ft, 25% from 5 ft, 45% from 10 ft (with sprinklers).
- **Accessible parking:** 2% of the spaces, at least one.
- **Sprinklers:** always.

ARLO: `mfCode()` in `index.html` works these out and shows them with the massing.
