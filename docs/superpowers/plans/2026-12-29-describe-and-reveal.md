# Describe and Reveal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. The owner wants this built in one session without subagents. Steps use checkbox (`- [ ]`) syntax.

**Goal:** After the lot, people describe a house in words and photos, see the finished house and its plans together, and edit both on one screen with one chat.

**Architecture:** The text becomes a brief (`readBrief`), one search plans the house from the whole brief (`briefFind`), and `briefCheck` compares brief and result; the reply is written from that check. The House screen is today's mass screen. The old plan board (`.pboard`) moves into it as the enlarged plan; `#planner` stays in the page, hidden, because the planner engine and the benches use its controls.

**Tech stack:** plain JS and CSS in `index.html`, Playwright benches in `tools/bench`.

**Spec:** `docs/superpowers/specs/2026-12-29-describe-and-reveal-design.md`

## Global constraints
- `index.html` stays one self-contained file; works from `file://`; no online language model; photos never leave the browser.
- Single-family only. Multifamily goes from the lot check to the massing as now.
- Words win over the photo. The look never changes the plan. No bedrooms on the first floor of a house with two or more floors.
- What gives way, first to last: extra rooms, square feet, garage type, bathrooms, bedrooms, floors.
- Existing look: black, white, one orange (`#ff6a1a`), Inter, the buttons and radii already in the file. New spacing on a 4 px grid, weights 400 to 600, one easing curve, no loops, no extra text on screen.
- Copy fixed by the spec: "Describe the house you're picturing", "White farmhouse, big porch, 4 bedrooms, 3 baths", "Photo", "Show my house", "Skip and suggest one for me".
- Steps: Site, Describe, House, Drawings (`data-st` 0 to 3).
- Every plan the reveal shows has an empty `planBad()`, or is the plan ARLO suggests today.

## Review focus
1. "no garage", "without a porch", "not modern": a thing named to be left out must not be added. (Task 1)
2. Number words, "3-bedroom", "2.5 baths", "3br/2ba": read the same as digits. (Task 1)
3. Asking for more than the lot holds (6 bedrooms on 25 ft): the best legal house and an honest line, never an error or an empty screen. (Task 2)
4. Text with nothing ARLO knows, or only a photo that is not a house: today's suggestion and a line saying so. (Tasks 2 and 5)
5. Going back to Describe after edits: a warning before the house is replaced, and undo and the old chat do not leak into the new one. (Task 5)

## Files
- `index.html`: `/*BRIEF:BEGIN*/…/*BRIEF:END*/` (reader, search, check, reply); `/*DESC:BEGIN*/…/*DESC:END*/` (Describe step and reveal); changes to the chat log helpers, `openPlanner`, `setMassView`, `mPlans`, `curStep`, `goStep`, `STEPS`.
- `tools/bench/brief.json`: 100 descriptions `{t, W, D, city, want, set:'tune'|'held'}`; `want` uses the keys of a brief.
- `tools/bench/brief.js`, `tools/bench/house.js` (screen checks), `tools/bench/flow.js` (shared way in for all benches).

### Task 1: Read the description
**Produces:** `readBrief(text) → {fl, bed, bath, sf, rooms:{type:n}, open, dbl, gt, gd, no:[…], look:[clauses], people:[…], left:[…]}`; a part that was not mentioned is `undefined`. `__A.brief(text)`.
- [ ] Write `brief.json` (50 tune, 50 held, the four failed ones in tune) before any reader code; do not look at held misses one by one while tuning.
- [ ] Write `node bench/brief.js read`: prints each wrong field and the share right for each set. Run it: fails, `__A.brief` missing.
- [ ] Implement `readBrief` with the chat's `chNorm` and `CH_TYPES`. "my parents" adds a bedroom with its own bath; "I work from home" an office; "N kids" gives N + 1 bedrooms when no number is named.
- [ ] Tune set at least 95% of fields right; report held. Commit.

### Task 2: Plan it once and check it
**Consumes:** `readBrief`, `massFit`, `planFromBubbles`, `planBad`, `massAvail`, `massSnap`, `massPut`.
**Produces:** `briefFind(B, ms) → {ok, tries}` (plans into `PL`), `briefCheck(B) → [{k, want, got, ok, why, near}]` (reads only the finished plan, `calc(S)` and `curSty()`), `briefSay(B, C) → string`.
- [ ] `node bench/brief.js plan` fails: for every description the finished house either has each thing or the reply names it as missing; no claim differs from the plan; `planBad()` empty.
- [ ] Implement: rooms for `n` floors with the exact counts, several widths, depths and garage types, hard rules first, then the weights of what gives way; the look goes on last through the chat's own look commands and is checked in `curSty()`.
- [ ] Held set at least 90% met or correctly explained, false claims 0, rule breaks 0. Commit.

### Task 3: One chat
**Produces:** `chLog()`, the only place that says which log is in use; it always returns `$('mlog')`. `#clog`, `#cform` stay hidden as aliases until Task 6.
- [ ] `chat.js` types into `#min`; run part 0/4: same result as before the change.
- [ ] Replace every `massview ? mlog : clog`; drop "Open the mass to see it" and the two hellos; one set of suggestions for the screen in view. Commit.

### Task 4: The House screen
**Produces:** `planBig(fi|null)` (null: the house is large), `body.planbig`.
- [ ] `node bench/house.js` fails: at 1440×810 no page scroll; plans are buttons; a click enlarges that floor and puts the house in its place; Esc and a click on the house swap back; a chat change alters both; the view never swaps by itself; the house fills at least 45% of the view's width.
- [ ] Implement: `.pboard` moves into `.fig`'s cell; the plan row shows the other floors and, in place of the enlarged one, the house; the fixed view frames the house.
- [ ] Look at it at 1440×810 and 1280×720. Commit.

### Task 5: Describe and reveal
**Produces:** `openDescribe()`, `showHouse({text, files})`, `reveal()`, `S.desc` (the text, saved).
- [ ] `house.js` fails: lot check opens Describe; words only, photo only, both, and skip all end on the House screen; text and photo are first in the chat; reload offers the saved description; replacing an edited house asks first; reduced motion plays nothing; a click skips the reveal.
- [ ] Implement. The photo is read before planning ends: what the words leave open (floors, width, garage, look) comes from it. Commit.

### Task 6: Phone, old screen, notes, release
- [ ] iPhone size: no sideways scroll, the chat box is always reachable, an enlarged plan fills the screen.
- [ ] Remove the old plan screen's visible parts, "Back to floor plans", "Generate mass"; benches enter through `flow.js`.
- [ ] Unslop checklist on Describe and House, screenshots by eye.
- [ ] `CLAUDE.md`, `HANDOFF.md`; every bench clean on a snapshot; push to `main` only then.
