# The photo reader

Reads the style, floors, front width, front garage, walls, roof, porch and colors of a house from a photo, in the browser. Nothing is sent anywhere.

## Two networks
- **The first look** (`net.js`, `model.json`, `form.json`): small, inside `index.html`. Finds the house, its style, parts and colors. Works from `file://` and without a connection.
- **The eye** (`eye.js`, weights in `/photo-eye.js`, 30 MB, about 23 MB compressed): a vision transformer (ViT-S/16, 256 px, 8-bit weights) in WebAssembly. The page loads it only when a photo is uploaded, and the browser keeps it. It answers roof shape, street gables, floors, garage, wall color, whether a whole house is in view, which of ARLO's 54 styles it is, and which of 16 parts it has (tower, log walls, half-timbering, brackets, arched windows, arcade, porch round the corner, porch on two floors, giant columns, tile or metal roof, shutters, bay, solar panels, much glass, long balcony). About half a second a photo on the test computer. Without the file, or when it takes over 45 seconds, the first look answers alone.

### How the eye was made (`train/eye/`)
1. A large network (SigLIP 2 so400m, Apache 2.0) with one linear layer per question learned from the labels in `truth.json` (tuning photos only), `train/form_labels.json` and `train/eye/labels.json` (about 1,300 more Open Images photos, read by eye: Claude's, not an architect's).
2. The small one (ViT-S/16 AugReg, Apache 2.0) learned to give the large one's answers on 6,900 photos: `crops.py`, `targets.py`, `dist.py`, then `dist2.py` with garages added.
3. `eyeheads.py` fits the last layers and writes `photo-eye.js` from the files of `exp.py`. `mkwasm.js` builds the WebAssembly part.
4. Styles and parts (1 January 2027): the large network's text side names the styles and parts from short descriptions (`pr.py`, `txt.py`), corrected with photos labeled by eye (`stylelabels.json`, and the styles of the tuning photos in `truth.json`). Rare styles were looked for in 50,000 Open Images house photos with the small network (`mine.py`), and the finds that the large one or a look by eye confirmed were added (`boxes.js`, `emb3.py`, `tg4.py`; about 2,200 photos). `dist5.py` then trained the small network further on everything at once, rare roofs shown more often, and `eyeheads4.py` (with `h5.py`) writes `photo-eye.js`. A part's answer is shifted so that one half means right about three times in four.
The scripts were run by hand in one scratch folder and expect their files beside them; the photos are not in the repo.

### Two ways to score
- `node bench/score.js`: what is read from the photo, before the house is planned.
- `node bench/finished.js`: what the finished house shows after the plan was fitted. This is what a person sees. Gables of front wings and garages count.

**The finished house** (178 whole-house photos, 29 December 2026; "before" is the version of 28 December):

| | tuned photos | held out before | held out now |
|---|---|---|---|
| Floors | 97% of 118 | 86% of 57 | 89% of 56 |
| Garage | 99% of 93 | 67% of 51 | 88% of 50 |
| Street gables | 95% of 112 | 69% of 49 | 81% of 48 |
| Street gables, either of two readings right | 98% | 76% | 88% |
| Roof shape | 99% of 103 | 55% of 47 | 59% of 46 |
| Roof shape, either of two readings right | 100% | 70% | 70% |

Only the held-out columns say how well it does on a new photo. The fixes for garages, gables and one-story houses were found by looking at misses on held-out photos too, so those numbers are a little kind; the network never saw them. On another 101 fresh Open Images photos the eye alone reads the roof right on 91% and the gables on 94%. On 63 hard garage photos (most with rooms above the garage) it is right on 71%.

Hip against side-gabled roofs, A-frames and single slopes next to flat roofs are still read wrong most often. The photos left out of tuning have 9 A-frames, single slopes, barn and mansard roofs and 10 hips among 59; the tuning photos have 4 and 7 among 127.

**Styles and parts** (1 January 2027). On 71 held-out photos of `truth.json` the first style is right on 73% (69% with the version before the extra training) and one of the three offered on 94% (86%). When the card says "This looks like" (the eye is at least 40% sure) it is right on 35 of 41. The labels are Claude's and allow more than one style per house. Floors, garage and gables stayed within one or two photos of the table above, roofs went from 59% to 64%.

The style and the roof are checked against each other (`esRoof`). An A-frame also needs the outline: `steep` in `photoForm` follows both roof edges down from the peak. Its limits were set on eight held-out photos, so they are a little kind. Still weak: barn roofs (both held-out ones are missed), tall modern gables that look like A-frames, and parts too rare in the photos to learn (glass gables are left out; round windows, square towers, courtyards, low decks and slats stay buttons or come with the style).

What the eye sees reaches the house through `seenLook`. A part brings what it stands on: brackets a deeper eave, a porch round the corner a full front porch. `node bench/elements.js` puts each of the 54 styles and ten parts in by hand and checks that the card names the style, that the house shows it and that the plan stays clean.

# The first look, and how it got here
- `net.js` runs the network in plain JavaScript. `model.json` holds its weights (about 0.9 MB as 8-bit numbers, 1.2 MB as text).
- `embed.mjs` copies both into `index.html`. Run it after changing either: `node tools/photo/embed.mjs`.
- `eval.js` measures it with the code that ships.
- `train/` holds the training scripts and the labels. The photos are not in the repo: `dl.py` fetches them by id from Open Images. The scripts were run by hand in a scratch folder and expect their files beside them.

## How it was made
A small network (MobileNetV2, half width, 192 px) learned from the answers of a much larger one (CLIP ViT-L/14), which had first been taught ARLO's styles from about 1,400 photos labeled by eye. It also learned where the roof, wall, windows, door, sky and plants are, from the point labels of Open Images; `photoRead` uses that to take each color from the right part. One pair of eyes made the labels (Claude's, not an architect's).

## How good it is
219 photos of houses it never saw in training, and 150 random pictures that are mostly not houses (`eval.js`, December 2026):

| | |
|---|---|
| First guess right | 67% |
| Right one among its first three guesses | 89% |
| Switches the style by itself | 48% of houses, right 87% of those |
| Declines a picture of a house | 8% |
| Declines a picture without one | 83% |
| Switches the style on a picture without a house | 7% |

On 96 of those photos, when it names a feature (over 65% sure): roof right about 9 times in 10, wall material 9 in 10, porch 9 in 10. It stays quiet on the rest. The limits in `PHC` (`index.html`) were chosen on these same photos, so expect slightly lower numbers on new ones.

## Massing
`photoMassing` turns the reading into a wish and `massTo` finds a plan for it.

- **Floors:** the network's guess weighed with what is usual for the style (typical shares in `PHF`). On 83 of those photos, counted by eye, the best guess is right 84% of the time. ARLO only uses it when it is 75% sure: 57% of photos, right 91% of those.
- **Front width:** from the width and height of the house in the picture, with 10 ft a floor (typical). It is a rough figure, good to perhaps a quarter either way, because most photos show some of the side. It is not used when the house runs off both edges of the picture.
- **Garage at the front:** only when 80% sure. The test photos held just three clear ones, so this is hardly tested. A lot with an alley keeps its garage at the back.
- **Gable direction and a second front gable:** from the same network, not measured on their own.

ARLO does not report dormers or shutters: tests showed those guesses were little or no better than always giving the usual answer. Newer suburban houses are recognised, but ARLO has no style for them and offers the closest it has.

## Parts of the house
`photoParts` measures the pixels inside the box the network found: thick flat roof edge, two heights, balcony, glass, dark frames, outside chimney, front deck, white walls in shade. It was tuned by eye on Open Images houses, not scored, so expect some misses. When the network sees brick, `photoRead` takes the wall color from the red-brown pixels, so a white porch no longer hides the brick.

## The front (`photoFront`)
Reads the front without the network: small squares are sorted by color and by the network's roof, wall and glass maps, then joined into rectangles. A strong blue far from the light on the other walls counts as paint, because gable walls are often taken for roof. Where this color and the one from `photoRead` differ in hue, the stronger color is used. Three stories are only accepted when the front is less than 1.3 times as wide as it is tall. On modern houses, wood that forms no clean rectangle becomes one flat panel on the story where most of it is.
Known weak points: fronts seen at a steep angle, houses with close neighbors in the same picture, night photos, and roofs with several gables (ARLO draws one or two).

## The shape (`photoForm`, `photoShape`)
Plain edge finding, no network. A gable is two slopes of the same steepness that meet at a peak, with wall under them and sky or roof above. A garage door is a wide rectangle that reaches the ground, counted only when the network also sees a garage (over 30% sure, or over 12% with a very clear outline). Long level edges about halfway up a modern house mean the upper story hangs over the lower one. Tuned by eye on 18 suburban and 16 modern photos from Pexels, not scored.

`photoTrim` then narrows the network's box to the house itself, so fences, trees and neighbors no longer count: the one front gable that rules the picture, or what stands under one long eave, or the part between two gaps. A cut never goes through a gable. `photoShape` also decides:
- **One story:** one row of windows under a long low roof, or a single front gable on a low style (craftsman, bungalow, ranch, shotgun). A side wing whose roof rises over the eaves means the gable is not the whole house.
- **No garage in the photo:** the garage goes behind the house at the end of a side driveway, so the house can be as wide as in the photo.

**Colors with the outlines:** what is inside a front gable is wall, and a garage door and the drive in front of it are not. A wall that is less than 0.85 times as bright as the brightest thing on the house is painted, not white. That limit was set by eye on 27 photos from Pexels.

Still weak: dark siding next to a lighter neighbor (navy can read as brown), sage green (reads as gray), a one-story garage wing under a steep gable (it can be read as a garage under the house), and houses seen at a steep angle.

## The labeled photos and the score (26 December 2026)
`truth.json` holds 250 ordinary houses from Pexels (page numbers only; the photos are fetched and stay out of the repo), labeled by eye: floors, garage, side of the garage, roof, front gables, wall color and the parts one can see. 167 are used for tuning, 83 are held out.
`node bench/score.js` (from `tools/`, about a minute once the network's answers are cached) reads them all and prints each score and every miss.

| | first version, held out | 26 Dec, held out | with the closer look, held out | 27 Dec, held out* | tuned photos now |
|---|---|---|---|---|---|
| Floors | 94% of 35 | 87% of 60 | 82% of 74 | 85% of 74 | 96% |
| Garage | 88% of 42 | 89% of 46 | 83% of 52 | 83% of 52 | 92% |
| Wall color | 53% | 60% | 59% | 66% of 80 | 75% |
| Front gables | 47% | 47% | 63% | 63% of 60 | 91% |
| Roof shape | 46% | 44% | 56% | 56% of 59 | 89% |

*The new wall color and floor rules of 27 December were chosen after looking at the misses on all photos, the held-out ones too, so those two held-out numbers are a little kind. Roof, gables and garage did not change.

Only the held-out columns say how well it reads a new photo: the closer look was taught with the tuned ones. Floors and garage look lower because it now answers photos it used to leave open (floors: 61 of 77 right, 52 before). Roof and gables are scored as drawn.

A second, blind reading by the same person agrees with the first on 94% of roofs and gable counts (`second` in `truth.json`), so nothing can score much above that. Counting either reading as right: roof 66%, gables 68%.

### The closer look (`photoLook`, `form.json`)
- After the outlines are found, the network looks again at the house alone and at its upper half. Its 1280 numbers for each, plus 41 numbers from the outlines (`photoGeo`), go through one linear layer for roof shape, front gables, floors, garage, and whether a whole house can be read at all.
- `roofLook` chooses roof and gable count together, and `gablesRaw` slides gables apart so the count is what gets drawn.
- Train: `zoom.js` (runs the app itself, so training and the live site can't differ), then `form.py write`, then `embed.mjs`. `form.py cv` checks it on photos left out in turn: roof 78%, gables 83%, floors 90%, garage 83%.
- **Ceiling:** a network about 100 times larger, taught the same way, reached 81% on roofs, 79% on gables and 84% on floors. More labeled photos no longer help (going from 160 to 322 extra changed roofs by less than a point). 90% needs a different method, not more tuning.
- **When it is not sure** (under 70%, `PHC.ask`), the photo card asks and shows its best answers as buttons. On held-out photos it is right when sure on 93% of gable counts, 91% of floors, 90% of garages and 78% of roofs. The limit was chosen while looking at those same photos, so expect a little less.

`score.js` also prints side wings (one-story parts beside a two-story house): 8 of 15 found and none where there is none, with limits chosen on these same photos. It also prints which houses are drawn as a story and a half: 10 of the 13 labeled that way.

The score only counts facts. A house can score well and still not look like the photo, so also put photo and house side by side, both seen from the street.

What was added for it:
- **Four more heads** (`color`, `gar3`, `fl3`, `part`), linear, on the same features; made with `train/heads2.py`. `fl3` and `gar3` fill in where the outlines give no answer. `part` names small parts; only the tile roof is reliable enough to set by itself, the others order the buttons.
- **Wall color** (`wallName`): the pixels, the pixels as they would be in good light, and the network vote on a name. Shutters and doors keep their old reading.
- **Garage under the house:** a row of windows over the door means yes; a network that all but rules it out means no. It always means two stories or more.
- **Neighbors** (`photoTrim`): a part of the picture with hardly any house between it and the rest, that runs past the edge of the photo, is another house.
- **Roof between the floors:** `SH.pent`, from the network's roof map: over a garage it is the narrow roof (`xt.pent`), without one it is a full porch.
- **Porch gable:** a small gable whose foot is at the first-floor ceiling is a portico, not a roof gable.
- A painted color is siding, not brick; no chimney when none is seen; a balcony only when the network agrees.

Still weak: hip against side-gabled roofs, steep angles, black-and-white photos (colors), corner towers, and modern houses made of several boxes.

## Roof height
`photoRise` reads how high the roof stands above the walls, from the squares marked as roof and wall in the closer look (the median over the columns where the roof is highest). `roofRise` draws side gables, hips and front gables that steep: between 0.3 and 0.85 (0.67 for side gables and hips on two floors or more, a limit set by eye), and never over the height limit. There is no labeled slope to score this against; it was judged by eye on photos.

## Tried for roofs, no gain (cross-validated on the tuning photos)
- The roof, wall and sky map as extra input: roof 66% against 65%, gables the same.
- Teaching the small reader from a larger one (CLIP) on 1,200 unlabeled house photos: roof 64 to 66%, gables 76 to 78%, no better than without. The larger one itself reaches only 68% on roofs in the same test.

## Would an online model read better? (not tested)
The owner chose to keep photos in the browser and skip this.
`vision/test.mjs` sends the 83 held-out photos to Claude and prints its score beside ARLO's (about $1 to $3, stops at $3). It needs an Anthropic key and runs on your own computer: `npm install && node test.mjs` in that folder. The site does not use it; photos still stay in the browser. The labels were read by Claude too, so check the misses by eye before trusting the score.

## Colors, floors and shape rules added on 27 December 2026
- **Wall color** is a vote between the pixels of the wall and the network's color answer (`wallName`). Later corrections may change the shade but not the name of the color, unless the front has several materials.
- **Brick:** walls in a brick color are brick when the network sees brick about as likely as siding. On a modern house red-brown is read as wood, unless the network is sure of brick.
- **Floors:** `winRows` measures how much of the front has windows above one another. With almost none, the older estimate no longer pushes the answer to two floors.
- **Low eaves** (`photoEave`): how far down the roof comes on the front. A low one gives a two-floor house the half-story roof. `photoLow` adds how much of the house is roof and where its lower edge stands.
- **Overhanging flat roof** (`photoOver`): how deep the network sees roof under the skyline, and on how many columns. A parapet gives about none. Gives the thickness and color of the edge and the color of a wooden underside.
- **Blocks of a flat-roofed house** (`photoBlocks`): the skyline cut into level stretches, without trees. Gives the taller block, low side wings, a canopy and the width of the tall part.
- **The front door** (`photoDoor`): in the middle of the front, the plan gets a center hall when one works on the lot. With a portico on two floors, the tall portico too.
- **Small parts that go on by themselves** (`seenLook`): shutters (on from 50%, off below 30%), metal roof, gable truss, arched windows, flower boxes, diamond panes, skylights, solar panels, pergola. At those limits shutters were right on 27 photos and wrong on 4 (held out: 3 and 1); most others were right each time but are seldom held out, so they are not proven on new photos. Gable vents, a stone base and garage door glass are wrong too often and stay buttons.
- **Red front door** (`doorCol`): right on all five photos it fired on, chosen after looking at them. Other door colors can't be told from plants, wood and lamps on this coarse grid.
- **Tested without gain:** averaging three crops; finding brick below and siding above by the height that best parts the wall by color (shadows, stone bases and wood doors look the same as brick; the houses that do have it did not stand out). So a brick first floor is a button on the photo card and a chat request, not something the reader sets by itself. An A-frame can't be told from a steep front gable by its slope alone.
