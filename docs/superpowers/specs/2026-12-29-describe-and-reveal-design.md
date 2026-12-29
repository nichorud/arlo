# Describe the house, then reveal it

Status: waiting for approval. Single-family houses only.

## Why
ARLO sits between an idea and an architect. It is for people planning a home and for architecture students testing a site. Today it goes from the lot straight to a plan nobody asked for, and the house itself comes two screens later. People should say what they picture first, then see the whole house at once.

## Goals
- After the lot, one place to describe the house in words, photos, both or neither.
- The first thing they see afterwards is the finished house and its floor plans together.
- One screen and one chat for every change after that.
- ARLO says what it included, what it could not, and why. Nothing asked for is dropped silently.

## Not in this project
Multifamily, saved versions, share links, a concept page for the architect, style pictures, cost, drag editing. No online language model: words and photos stay in the browser.

## It would have failed if
- it feels like a form
- ARLO claims to have done something the plan does not show
- plans get worse because they follow a description
- the screen is crowded, or needs the page to scroll on a laptop

## The flow
Steps: **Site → Describe → House → Drawings**.

### 1. Describe
Opens when the lot is confirmed.

    Describe the house you're picturing
    [ White farmhouse, big porch, 4 bedrooms, 3 baths ]
    [Photo]                              [Show my house]
    Skip and suggest one for me

- The example text names a look, bedrooms and bathrooms, because that is what people should mention. No other fields.
- Several photos can be added, shown small, and removed. The first one sets the massing; the others follow today's rules for extra photos.
- "Show my house" works with words, photos or both. "Skip" gives today's suggested house.
- Coming back to this step shows what they wrote. Making a new house from a changed description replaces the current one, so ARLO warns first if they have made changes since.

### 2. The reveal
The house builds up from plan to walls to roof in its own style and colors, about two seconds, then the floor plans and the chat are in place. A tap skips it. With reduced motion set, it is not played.

### 3. The House screen

    +---------------------------+------------------+
    |                           | their words and  |
    |   the house, filling      | photo            |
    |   the view                | what fit, what   |
    |                           | didn't and why   |
    +-------------+-------------+                  |
    | First floor | Second floor| [ change it... ] |
    +-------------+-------------+------------------+

- The chat keeps its right third. The house opens framed on the house, not the lot.
- **Clicking a floor plan enlarges it** into the large area, and the house moves into the plan's place in the row. Clicking the house, or Esc, swaps back. The other floors stay in the row, so floors can be switched directly.
- The enlarged plan keeps what the floor plan screen has now: zoom, drag, House / Whole lot, aerial photo, the lot behind the plan and the lot coverage. Fixed / Orbit stay with the house.
- A change in the chat shows in the house and the plans together, whichever is large. ARLO never swaps the view by itself.
- The same chat, with its history and undo, continues on Drawings.
- Phones: house first, then the plans in a row, then the chat, with its box always in reach. An enlarged plan fills the screen.
- The separate floor plan screen goes away, and with it "Back to floor plans" and "Generate mass".

## Reading the description
The whole text becomes one **brief** before anything is planned:

| Part | Examples |
|---|---|
| Size | floors, bedrooms, bathrooms, square feet |
| Rooms | office, laundry, family room, mudroom, open kitchen, double-height living room |
| Garage | none, attached, behind, under; how many cars |
| Look | style, roof, wall material and colors, porch, dormers, balcony, chimney |
| People | "my parents", "three kids", "I work from home" |
| Not understood | anything left over, repeated back to them |

Rules:
1. The house is planned once from the whole brief. Requests are not applied one after another to a finished plan.
2. Words win over the photo. The photo fills in what the words leave open. ARLO's normal suggestion fills in the rest.
3. Zoning, the building code and ARLO's plan rules always win. No bedrooms on the first floor of a house with two or more floors, so "room for my parents" becomes a bedroom with its own bath upstairs, or one on the main level if they asked for one story.
4. When not everything fits, things give way in this order: extra rooms, then square feet, then garage type, then bathrooms, then bedrooms, then floors. The look never gives way to rooms, and never changes the plan.
5. After planning, ARLO checks the brief against the finished plan and model, and writes the reply from that check, never from the request.

The reply is short: what is in the house in one sentence, then one line for each thing that did not fit, with the reason and the nearest thing that would work.

## Approaches considered
**The step before the plans**
- Three concepts to choose from: easy to react to, but narrow lots rarely give three truly different houses.
- A board or form of choices: simple, but nothing to see until the end.
- Questions in the chat: smallest change, but slow.
- **Picked: one bar for words and photos, then a reveal.**

**After the reveal**
- Separate plan and mass screens: more room for plans and less to rebuild, but people switch back and forth to see what a change did.
- **Picked: one screen, plans enlarge on click.**

**Reading the words** (builder's call)
- Send the text through today's chat: no new code, but four of four test descriptions came out wrong or incomplete, because each change is made to a finished plan.
- An online language model: understands the most, but needs a server and a key and sends the text away.
- **Chosen: read the text into a brief in the browser, plan once, check the result.** It shares the chat's word lists, so both understand the same words. Unusual phrasing will be missed and is said back to the user.

## Limits
- `index.html` stays one self-contained file that also works from `file://`. The larger photo network still loads only with a photo.
- The review rules in `HANDOFF.md` stay.
- The current design is kept in the browser as now, with the description. Photos are not kept after a refresh; the look taken from them is.
- No instructions or extra text beyond what is shown here.

## Order of work
1. The brief: reading, planning once, checking. Can be tested without any new screen.
2. One chat log in place of two.
3. The House screen with enlarging plans.
4. The Describe step and the reveal.
5. Phone layout, removal of the old screen, notes.

It reaches the live site only when all five work together.

## How we know it works
- **100 written descriptions** on lots from 25 to 90 ft wide, in the way real people write, half kept out of tuning. For each: does the house have what was asked, and if not, does the reply say so? Target on the unseen half: 90% of the things asked for are in the house or correctly explained. Target on all 100: no claim the plan does not support, and no plan that breaks a rule. These are written by Claude, so a few from real users should be added.
- The four that fail today are among the tuned half.
- All existing checks stay clean, the chat and photo ones on the new screen.
- By eye at laptop and phone size: the reveal, enlarging each floor, a change with the house large and with a plan large.

## Left to the builder
Animation details, the exact sizes of the plan row, wording of the replies, how many example phrases the reader knows, and how three-story houses share the plan row.
