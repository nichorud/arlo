---
type: spaces
tags: [spaces, rules, parking]
---
# Parking and garages

How ARLO decides where the car goes (`garType()` in `index.html`). The garage changes the first floor and how much of the lot the house can take, so it is decided before the plan.

## With a rear alley
- **Detached garage at the rear, its door facing the alley.** Chicago, its inner suburbs, Denver, Minneapolis and Philadelphia row blocks work this way. Two-car garage 20–22 × 22 ft, with about a 10 ft gap to the house.
- Where ARLO has no street data (a sample or flat lot), it assumes an alley in those cities.

## Without an alley: follow the neighbors
ARLO looks at the buildings on the lots to either side (OpenStreetMap building footprints and driveways):
- **Detached garages in their rear yards, or side driveways,** on at least 40% of the neighboring houses: suggest a rear garage with a side driveway.
- **Garages attached to the house** on at least 40%: suggest an attached garage, or one built into the first floor on a narrow lot.
- The note under the model says what the neighbors have, for example "2 detached rear garages and 1 side driveway, 0 attached, among 2 nearby houses."

## Without an alley or neighbor data
The garage has to be reached from the street. In order of preference:
1. **Attached at the side** when the buildable width is 36 ft or more. The garage takes 12–22 ft of the width, so the house gets narrower. A mudroom sits between garage and kitchen.
2. **Rear garage with a side driveway.** A 10 ft driveway runs along one side to a garage at the rear. The house has to stay about 11 ft from that lot line, which narrows it.
3. **Built into the first floor** of a two-story house when the lot is too narrow for a driveway. A one-car garage (12 × 22 ft, or 20 × 22 ft for two cars on a wide house) takes the front corner of the first floor. The front door moves to the other side, and the garage opens into an entry, hall or mudroom.
4. **None (street parking)** for city flats and row houses (two-flat, three-decker, greystone, row house, brownstone, shotgun, Charleston single house), and for lots too narrow for any of the above.

Some cities restrict new curb cuts, so check the local code before adding a driveway.

## Limits from the code
From [[International Building Code 2021]] and, for the bedroom door, [[International Residential Code 2021]] (R302.5.1).
- At most 1,000 sf, with 7 ft of clear height.
- No door from the garage into a bedroom.
- Wall beside the garage door: at least 16 in, 24 in with a floor above.
