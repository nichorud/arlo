# ARLO benchmark

Generates 36 houses (20 across 18 places, 12 lot sizes from the Cook County parcel runs, 4 from Architectural Graphic Standards, auto and chosen styles, some added rooms) in the real ARLO code with Playwright, then compares each to the measured precedents.

    cd tools/bench && npm i playwright
    node bench.js          # writes bench/out.json and mass screenshots bench/m1..m20.png
    node compare.js        # flags problems against real-plan ranges; "(as in the real plan)" = also true of the source house
    node review.js         # bench/review.html: each output beside its real plan
    node mkreport.js       # report/index.html (needs report/m/*.jpg crops)

Run it after every change to the planner. It uses the page's `#arlotest` hook (window.__A).

## Lots anywhere in the US

    node bench/lots.js     # from tools/: address and town search, lots with no lot lines, assumed zoning

No live service is called; every request is answered by the script. It needs a local Leaflet (`npm i leaflet@1.9.4`, or `LEAFLET=<its dist folder>`).
`BASE=<an older index.html>` also checks that a Cook County parcel gives the same lot, mass and plan as there. `SHOT=<prefix>` writes screenshots.

## Buildings of two and three homes
`node bench/multi.js [part 0-2]` describes buildings on many lots and checks the plans, code rules, every sheet and the OBJ model, then chat changes and undo, a reload, a share link and the rows and courtyards that stay a massing. One browser page at a time.
`node bench/apt.js` checks apartment buildings on many lots (fit, plan rules), then the screens, every sheet, the OBJ model, the chat, a reload and a share link.
