# The photo reader

Reads the style, floors, front width, front garage, walls, roof, porch and colors of a house from a photo, inside `index.html`. Nothing is sent anywhere.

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
