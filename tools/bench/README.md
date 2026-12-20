# ARLO benchmark

Generates 36 houses (20 across 18 places, 12 lot sizes from the Cook County parcel runs, 4 from Architectural Graphic Standards, auto and chosen styles, some added rooms) in the real ARLO code with Playwright, then compares each to the measured precedents.

    cd tools/bench && npm i playwright
    node bench.js          # writes bench/out.json and mass screenshots bench/m1..m20.png
    node compare.js        # flags problems against real-plan ranges; "(as in the real plan)" = also true of the source house
    node review.js         # bench/review.html: each output beside its real plan
    node mkreport.js       # report/index.html (needs report/m/*.jpg crops)

Run it after every change to the planner. It uses the page's `#arlotest` hook (window.__A).
