# Prompting ARLO with Claude Code

ARLO's houses are drawn from the numbers in `vault/Styles`. Claude Code reads this vault (notes and PDFs), edits those numbers, rebuilds `styles.json` and checks the result. Open a terminal in the repo folder, run `claude`, and try these.

## Slash commands in this repo
- `/refine-style bungalow` – reads the bungalow note and every PDF in `Sources/PDFs`, fills in numbers with page references, rebuilds and screenshots the house.
- `/add-style "Queen Anne"` – makes a new style note from the template, with sources, and adds it to ARLO.
- `/add-source <url or pdf>` – makes a source note and pulls the useful numbers out of it.
- `/check-house greystone` – renders the house in each style and lists what looks wrong against the note.
- `/sync-rules` – updates ARLO's room sizes and hard rules from `Spaces` and `Code`.

## Plain prompts that work
- "The greystones look too squat. Using the Greystone guidelines PDF, fix the proportions."
- "Add a Chicago raised ranch for the southwest side."
- "Make the two-flat rear stair and porch show in the mass."
- "Compare the bungalow in ARLO with these three photos I'm attaching and adjust the note."
- "Check every style note: which numbers have no source yet?"

## The loop
1. Edit or ask Claude to edit a note in `Styles`, `Spaces` or `Code`.
2. `node tools/build-styles.mjs` turns the notes into `styles.json` and updates the copy inside `index.html`.
3. Open `index.html` (or the GitHub Pages site after pushing) and look at the house.
