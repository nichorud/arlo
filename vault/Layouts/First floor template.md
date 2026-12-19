---
type: layouts
tags: [layouts, rules, circulation, first-floor]
---
# First floor template

How ARLO lays out the first floor of a multi-story single-family house (`tmplPlan()` in `index.html`). It replaces stretching a transcribed precedent to fit, which kept producing jagged rooms and rooms in the wrong place. Precedents now only suggest the program and the stair side; the layout follows these rules. All sizes are typical values (the room minimums come from `vault/Spaces/`, the rest from the principles in [[General layout principles]] and [[Upper floors]]).

## Three bands, front to rear
1. **Front band** (street side, 11 to 15 ft deep): the entry in the corner beside the hall, the living room beside it.
2. **Middle band** (11 ft deep, the length of a straight stair): the stair, then small rooms in stacked strips (powder room, closets, pantry), then dining at the far wall so it has daylight.
3. **Rear band**: family room (if asked for), kitchen, then the mudroom in the far rear corner.

## Rules
- Every room is one rectangle. The only L-shape is the living room around the stair's bottom landing.
- **One straight hall**, 3.5 ft wide, runs along the outer wall from the entry to the rear. The stair sits beside it and opens onto it; the floor at the foot of the stair is its landing.
- The kitchen is always in the rear band; dining sits directly in front of it so the two share a wall.
- The family room is never against the living room (the dining and stair band separates them).
- The mudroom is always at the rear corner on two outside walls, one per floor, and owns the secondary exterior door. A mudroom is added when the program has none. A secondary door that a precedent places on the entry moves to the mudroom.
- Widths follow the room's wanted area but never below its minimum; if the minimums do not fit across the house the family room moves to the middle band. Leftover width goes to rooms below their maximum, family room first.
- If the lot is too shallow (rear band under 9 ft) the template steps aside and the older band planner runs.

## What is still open
See `HANDOFF.md`. The template needs a second stair shape (L-turn) for houses under 22 ft wide.
