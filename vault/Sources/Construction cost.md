---
tags: [arlo, source]
type: web
data_year: 2024
retrieved: 2027-01-01
used_by: "costRange() in index.html (between the COST markers)"
---

# Construction cost

What it costs to build a new single-family house, per square foot of finished floor area, by Census division.

**How these were read:** every figure below comes from **web search result summaries only**. The source pages were not opened (census.gov and eyeonhousing.org could not be reached from the session that wrote this note). Check each against the page before relying on it.

## Rates used

Median contract price per sf, contractor-built ("custom") single-family houses started in 2024, lot excluded. From NAHB's analysis of the Census Bureau's Survey of Construction.

| Area | $ per sf | Source | Seen as |
|---|---|---|---|
| United States | 166 | [1] | search result |
| New England | 190 | [1] | search result |
| Middle Atlantic | 188 | [2] | search result |
| East North Central | 186 | [2] | search result |
| South Atlantic | 155 | [1] or [2], the search summary does not say which | search result |
| East South Central | 129 | [1] | search result |
| West South Central | 138 | [1] | search result |
| Mountain | 169 | [1] or [2], the search summary does not say which | search result, wording less clear than the others |
| Pacific | 167 | [1] or [2], the search summary does not say which | search result |
| West North Central | none found, ARLO uses 166 | | |

1. NAHB, Eye on Housing, "Square Foot Prices Moderate in 2024", October 2025: https://eyeonhousing.org/2025/10/square-foot-prices-moderate-in-2024/ (article text; table number not known).
2. NAHB blog, "How Do Median Square-Foot Prices Differ by Region?", October 2025: https://www.nahb.org/blog/2025/10/square-foot-prices

Floor area, as the survey counts it: completely finished living space, including finished basement and attic; no garage, carport, porch, unfinished attic or utility room, or unfinished basement; exterior dimensions. Census Bureau, Survey of Construction definitions: https://www.census.gov/construction/soc/definitions.html (search result).

Newer context, not used: NAHB reports a national median of $171 per sf for custom houses started in 2025 (https://eyeonhousing.org/2026/09/custom-home-premium-highest-since-2011/, search result). No full table by division was found for 2025, so all rates stay on 2024.

Division medians rest on much smaller samples than the national one (NAHB, as summarized in the search results).

## ARLO's own judgment (typical)

- Range: 0.85 to 1.6 times the median, rounded to $5,000. Typical, not from a source. Half of houses cost more than a median, and one-off houses on city lots tend to run high.
- A finished basement room and a guest house are added to the floor area at the same rate (typical).
- No separate price for a garage, porch or deck. A contract price covers the whole house while the floor area leaves these out, so the rate already carries what is usual; anything beyond that is inside the range or outside it.
- The note says houses in large, expensive cities can cost more than the high figure (typical). A division median mixes rural, suburban and city houses.
- No adjustment for stories, and no inflation from 2024.

## Region

From the lot's coordinates, only when the lot was picked on the map. Outlines: Census divisions merged from [us-atlas](https://github.com/topojson/us-atlas) 3.0.1 `states-10m` (ISC license, Census boundary files), simplified.
