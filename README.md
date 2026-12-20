# ARLO

**Automated Residential Lot Optimizer.** Pick a real lot in Illinois, get a suggested floor plan and edit it in a chat box, see the house on the real terrain in a typical Illinois style, and export it to Rhino.

**Use it:** https://nichorud.github.io/arlo/

## Set up on your computer
1. Clone: `git clone https://github.com/nichorud/arlo.git` (or use GitHub Desktop, or Code → Download ZIP).
2. **Obsidian:** Open folder as vault → choose `arlo/vault`. Start at `Home.md`.
3. **PDFs:** download the free PDFs listed in `vault/Sources/PDFs/README.md` into that folder.
4. **Claude Code:** open a terminal in `arlo` and run `claude`. It reads `CLAUDE.md`. Try `/refine-style bungalow`.
5. After editing a style note: `node tools/build-styles.mjs`, then open `index.html`.
6. Publish: commit and push to `main`; GitHub Pages updates in a minute.
