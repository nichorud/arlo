# ARLO vault

Knowledge base for ARLO: real house plans and the rules drawn from them, for houses across the United States.

## Start here
- **[[_Rules from precedents]]**: rules measured from every precedent (generated; rebuild to refresh).
- **Precedents**: 32 real houses, each a note with its source, a link to the original drawing, footprint, entrances, garage and a room-by-room layout ARLO loads. 26 are measured plans read from public-domain catalogs and HABS drawings; 6 are documented types.
  - Mail-order bungalows and two-stories (Sears 1921): [[Sears The Rodessa No 7041]], [[Sears The Clyde No 9030]], [[Sears The Olivia No 7028]], [[Sears The Osborn No 2050]], [[Sears The Del Rey No 3065]], [[Sears The Columbine]], [[Sears The Homeville No 3072]], [[Sears The Stone Ridge]], [[Sears The Vallonia]], [[Sears five-room bungalow p 32]], [[Sears The Martha Washington No 3080]], [[Sears The Elmwood No 3068]], [[Sears The Maytown No 3047]]
  - Chicago: [[Chicago two-flat Radford Design No 4037]], [[Chicago workers cottage The Vixen]]
  - South: [[Shotgun house 355 Third Street Thomas Alabama]], [[Pyramidal cottage 303 Third Street Thomas Alabama]], [[Charleston single house 8 Court House Square]], [[Crosby House dogtrot Island Grove Florida]]
  - Postwar (Capes, ranches, garages): [[Small House Planning Bureau Design D-114]], [[Small House Planning Bureau Design D-168]], [[Cassens 936 sf ranch]], [[Cassens 1042 sf ranch]], [[Cassens story-and-a-half with attached garage]], [[Design C-54 ranch with breezeway]], [[Design C-329 ranch with front wing and garage]]
  - East Coast and other types: [[Philadelphia porchfront row house]], [[Philadelphia trinity bandbox]], [[New York row house Hatfield 1844]], [[New England three-decker]], [[Split-level 1950s-1970s]], [[Narrow-lot 3-story new build 25 ft wide plan 68985VR]]
- **Styles**: 21 house types; the numbers at the top of each note drive how ARLO draws the mass.
- **Layouts**: plan types and the principles behind ARLO's rules. Start with [[General layout principles]].
- **Code**: [[Illinois residential code basics]] (2021 IRC baseline), [[Chicago zoning RS-3 and RT-4]], [[Illinois town presets]].
- **Spaces**: [[Room standards]], [[Kitchen]], [[Bathroom]], [[Stairs and circulation]], [[Circulation and room access]], [[Parking and garages]].
- **Sources**: books, PDFs and sites; see [[Sources index]]. PDFs go in `Sources/PDFs`.
- **Prompts**: [[Prompting ARLO with Claude Code]].

## How ARLO uses this
ARLO picks the precedent itself; there is no list to choose from. When you press Generate it scores every precedent on:
1. **Location**: types common where the lot is (for example Chicago and the Midwest, New England, the South, California).
2. **Lot**: how well its width fits the buildable width, and its size against the area the lot allows (FAR, 40% coverage).
3. **Your bubbles**: number of floors, bedrooms and baths, and which room types you asked for.
4. **Style**: the style you set in the bubble step or in step 5 ("Auto" lets the location and lot decide).

The best match is scaled to the lot (at most 1.3×, so rooms stay realistic) and then adapted to your bubbles: each of your rooms takes the original room of the same kind nearest to where you put its bubble; original rooms you don't need are folded into a neighbor; rooms you added are carved out of the largest room in the same zone. Entrances and garage come from the precedent and the lot. Changing the style in step 5 re-runs the match and regenerates the plan.

## Rules for notes
- Every number traces to a source and page, or is marked typical in `confidence`.
- Precedent layouts: x from the left as seen from the street, y from the rear (0) to the front. Keep the `arlo-plan` block valid JSON.
- After editing: `node tools/build-styles.mjs`.
