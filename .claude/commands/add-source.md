---
description: Turn a book, PDF or web page into a vault source note with its useful numbers
argument-hint: <url or path to PDF>
---
Add the source `$ARGUMENTS` to the ARLO vault.

1. Read it (PDF from `vault/Sources/PDFs/` or the URL).
2. Create `vault/Sources/<Title>.md` from `vault/Templates/Source template.md`: author, year, kind, link, and the PDF path if there is one.
3. Under "Numbers taken from it", list every useful dimension or rule with its page. Paraphrase; don't copy long passages.
4. Suggest which style, layout, code or space notes these numbers should update, and apply them if they are clearly better than what's there. Then run `node tools/build-styles.mjs`.
