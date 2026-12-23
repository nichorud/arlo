---
type: source
kind: dataset
author: "Google (Open Images V7)"
url: "https://storage.googleapis.com/openimages/web/index.html"
pdf: ""
status: used
tags: [source]
---
# Open Images house photos

**By:** Google, with photos by many Flickr users
**Kind:** dataset

## Good for
Teaching ARLO to read the style, materials and colors of a house from a photo. See `tools/photo/README.md`.

## What was used
- Photos tagged as houses, looked at once for training. None are stored in this repo or shown on the site.
- The point labels for roof, wall, window, door, sky and plants.

## License
Google lists the photos as CC BY 2.0 and its labels as CC BY 4.0, and asks users to check each photo's license themselves.

## Other parts
- CLIP ViT-L/14 (OpenAI, MIT license) gave the answers the small network learned from. It is not on the site.
- MobileNetV2 starting weights from Keras Applications (Apache 2.0).
