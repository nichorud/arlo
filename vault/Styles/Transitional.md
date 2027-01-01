---
type: style
id: transit
order: 44
name: Transitional
state: US
era: 2005–today
region: New houses in suburbs nationwide
program: sf
stories: 2
width_ft: [36, 54]
depth_ft: [28, 40]
lot_width_ft: [50, 90]
first_floor_raise_ft: 1
floor_to_floor_ft: 10.5
roof: hip
roof_pitch_in_12: 10
ridge: side
eave_ft: 0.8
parapet_ft: 0
cornice: false
wall: brick
wall_sides: brick
party_walls: false
front_bays: 4
window_w_ft: 3.5
window_h_ft: 6.5
sill_ft: 1.2
door: center
stoop: true
porch: none
porch_depth_ft: 0
porch_piers: none
front_bay: none
dormer: none
front_gable: true
half_timber: false
roof_cover: shingle
rafter_run_ft: 21
board_batten: false
shingle_walls: false
window_color: "#26282b"
clean_panes: true
modern: false
character: [plate, spn-1, lamp, bsh, gpr-2]
gables: ["away|.36|1.17"]
garage_style: wood
palettes: ["White painted brick, black sash, oak door|#efebe1|#e4ded1|#3f4245|#a06c43|#1f2123||#a06c43", "Limewashed brick, limestone, bronze|#ddd3c2|#cdc2ad|#5a524a|#6b452d|#3a322c||#6b452d", "Soft gray brick, charcoal, black door|#b4b0a8|#d8d4cb|#3a3d40|#22262a|#26282b||#3a3d40", "Warm greige stucco, walnut|#cfc5b4|#e3dccd|#4a4540|#6b452d|#3a322c||#6b452d"]
schemes: ["The limestone entry|pal=0|wall=brick|parts=plate-1,lamp-1,wtab-2,bsh-1,gpr-2|panels=entry~stone~#d8d0bf|garage=wood", "The tall strips|pal=2|wall=brick|parts=spn-1,plate-1,lamp-1,bsh-1|garage=wood", "The framed window|pal=1|wall=brick|parts=shrd-1,plate-1,wtab-2,lamp-1,bsh-2|garage=wood", "The wood portal|pal=3|wall=stucco|parts=port-1,lamp-1,bsh-2|garage=wood", "The brick below|pal=3|wall=stucco|lo=b|cL=#b9afa0|parts=plate-1,lamp-1,bsh-1|garage=wood", "The arched door|pal=1|wall=brick|parts=adr-1,lamp-1,wtab-2,bsh-1|garage=wood|door=pair", "The twin gables|pal=0|wall=brick|parts=plate-1,lamp-1,wtab-2,bsh-1|gables=near~.34~1.17,away~.34~1.17|garage=wood"]
door_design: pair
grille_top: [1, 1]
grille_bottom: [1, 1]
chimney_top: slab
chimney_wall: brick
confidence: "Demand is sourced; the shape is not: plan sellers and photo captions describe it loosely and give no sizes. The 21 ft rafter run is the drawing limit used for newer houses. No measured precedent in the vault yet. Every size, slope, eave, window and color not named under Sources is a typical value, not measured; era dates not named there are approximate. Pages marked (extract) were read only as the summary a search returned: open them before quoting."
sources: "Pages listed below"
tags: [style, us]
---
# Transitional

**Era:** 2005–today · **Where:** New houses in suburbs nationwide

A calm new house between traditional and modern: the familiar roof and even windows, but painted brick or stucco, large plain panes in dark frames and hardly any trim.

## Signature parts
- Hip roof with one plain street gable, narrow eaves.
- One light wall material on all sides.
- Dark window frames without bars, no shutters.
- Paired glass front door under a thin flat metal canopy. ARLO draws such a plate only on modern styles; this one gets the small sloping hood until it can ask for the plate.

## What sources show (research of January 2027)

- White painted brick next to colored stone, with black windows (T1, extract, photo caption, Cary NC).
- Limestone accents, lime-washed brick and a metal roof with raised seams (T1, extract, photo caption, Chicago).
- Double arched wood doors between two lanterns (T1, extract, photo caption).
- Painted brick with a swooping roof, cast-stone details, a box window, metal accent roofs and a wood garage door with windows (T1, extract, photo caption, a house after Tudor models).
- A plan of 2,898 sq ft: painted brick, **two equal two-story gables beside the entrance**, main slope 10 in 12 and second slope 14 in 12, three shed dormers in wood (T2, extract).
- A plan of 4,048 sq ft called transitional: two stories, painted brick (T3, extract; its slope is printed as "12 on 10", so it is not used here).

These are single houses, not rules. The combinations below are my choice (typical).

## Eight things to add

| # | Thing | ARLO now | Basis |
|---|---|---|---|
| 1 | **Steeper, sharper gables:** main roof 10 in 12 instead of 8, street gables 14 in 12 | `roof_pitch_in_12: 10`, `gables: ["away\|.36\|1.17"]` | T2 |
| 2 | **Two equal gables** on fronts wide enough | needs drawing: the places are only away, door and middle, and `door` puts a gable over the door. The nearest today is one over the door and one away from it: `["door\|.3\|1.17", "away\|.3\|1.17"]` | T2 |
| 3 | **Stone at the entrance:** smooth limestone field round the door, one story, painted brick elsewhere | `panels=entry~stone~#d8d0bf` | T1; form typical |
| 4 | **Plain stone or cast frame** round the door instead of pilasters | `surr-1` is too classical: needs a flat version | T1; form typical |
| 5 | **Tall window strips:** dark wood or metal panels between the upper and lower windows | `spn-1` | typical |
| 6 | **Box window** in a dark metal frame at the main room, with its own small metal roof | `shrd-1` for the frame; the box itself needs drawing | T1 |
| 7 | **Wood as the one warm color:** door, garage door, and a slatted field | `door_design: pair`, `garage=wood`, `slat-1` | T1 (doors); rest typical |
| 8 | **Base and lamps:** soldier course at the base, two tall lanterns | `wtab-2`, `lamp-1` | lanterns T1; course typical |

Keep calm by rule: at most **two wall materials**, **one** feature from 3 to 6 on each front besides the gable, no shutters, no shingles in gables, no knee braces, no corner stones, one window size per floor.

## Composition rules
- Windows stand floor over floor in one size.
- Differs from [[Traditional suburban]] (brick below and siding above, shutters, shingled gable) and from [[Contemporary]] (one sloping roof, no gable).

## Typical plan
See [[Center-hall plan]]; the living rooms open into each other at the back.

## Sources
- [Architectural Designs, Transitional](https://www.architecturaldesigns.com/house-plans/styles/transitional) (extract): 1,583 plans, marked as trending
- [Home Innovation, 2025 builder survey](https://www.homeinnovation.com/insights/blog/what-the-2025-builder-survey-reveals-about-us-home-design-trends/46076) (extract): contemporary, modern and transitional together are 40% of new houses; no figure for transitional alone
- [The Plan Collection, What is a transitional style house](https://theplancollection.com/blog/what-is-a-transitional-style-house) and [NewHomeSource, Transitional architecture](https://www.newhomesource.com/learn/transitional-architecture/) (extracts, one summary for both): traditional forms with cleaner lines and other materials
- [Houzz, transitional brick exteriors](https://www.houzz.com/photos/transitional-brick-exterior-home-ideas-phbr2-bp~t_736~s_2112~a_32-223?pg=2) (extract, photo captions): mostly brick or stucco, often white or painted, hip or gable roof

### Added with the research of January 2027

- T1 [Houzz, transitional brick exteriors](https://www.houzz.com/photos/transitional-brick-exterior-home-ideas-phbr2-bp~t_736~s_2112~a_32-223?pg=2) and the painted-brick and black-roof pages of the same site (extracts, photo captions; which page shows which house was not checked)
- T2 [eplans, 2,898 sq ft plan](https://www.eplans.com/plan/2898-square-feet-4-bedroom-3-50-bathroom-2-garage-tudor-modern-sp371701) (extract; filed there under Tudor and modern)
- T3 [Architectural Designs 915053CHP](https://www.architecturaldesigns.com/house-plans/4-bed-4000-square-foot-transitional-home-plan-with-painted-brick-exterior-915053chp) (extract)
