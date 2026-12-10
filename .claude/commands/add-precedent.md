---
description: Add a real house plan to the precedent library
argument-hint: <url of a plan image or catalog page>
---
Add the house at `$ARGUMENTS` to `vault/Precedents`.

1. Confirm the source is public domain or a public record (pre-1929 catalogs, HABS/HAER, government reports) or that you only record facts (room names and sizes), not the drawing.
2. Open the plan and read every room: label, dimensions, and its position. Work out the overall width and depth.
3. Write a note like the others: front matter (`type: precedent`, id, name, kind measured|type, style, era, region, width_ft, depth_ft, stories, entries, porch, garage, source, url) and an `arlo-plan` JSON block. Coordinates in feet: x from the left as seen from the street, y from the rear (0) to the front.
4. Check that the rooms tile the footprint without large gaps or overlaps, and that each entrance sits on the wall it is on in the drawing.
5. Run `node tools/build-styles.mjs`, open ARLO, pick the precedent in the bubble step and generate the plan with "Follow the original plan". Compare with the drawing and fix the note.
