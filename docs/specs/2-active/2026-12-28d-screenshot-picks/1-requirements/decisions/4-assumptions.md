---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- The list takes the shape set out in the requirements, which follows the picks already in the user's notes. If the note needs another shape, the instructions to the model and the text change.
- Several screenshots of one thing give one pick. If each screenshot should give its own line, the merging goes.
- A screenshot picked or marked to archive is kept, as in every other delete on this page. If it should go too, the check for those marks comes out.
- The user pastes the text into Obsidian by hand. If the page should write to the note itself, it needs to know where the vault is.
- The user finds the screenshots by eye. If they are hard to find among photos, the grid needs a filter for screenshots.
- The list is not kept: leaving the screen or reloading loses it, and the screenshots can be read again. If it should be kept, the page must store it.
- The model describes only what the screenshot shows, and looks nothing up on the web. If a pick needs more, the page needs a search service too.
- Nothing on the page calls a line of the list a pick, since a pick is already a mark on a photo here. If a label still confuses, only the labels change.
- Sending the selected screenshots to Mistral is acceptable, whatever else they show. If not, the model has to run on the user's own computer.
- DeepSeek V4.1 Flash 1017 reads screenshots well enough. It has read one made-up image, and no real screenshot. Mistral deprecated it on 2026-12-22 for 1214, which its API did not accept on 2026-12-28. If it misreads them or is withdrawn, another of Mistral's image models takes its place in .env, and nothing else changes.
- After copying and deleting, the page goes back to the grid. If the list should stay on screen in case the clipboard is overwritten, the screen stays open instead. It has an undo button of its own.
- A screenshot filling the right side is large enough to check. If small text on a wide one cannot be read there, it needs the zoom the page has for photos.
- Quotes go in a list of their own, tagged #quotes, below the picks. If the user's notes hold quotes in another shape, or among the picks, the text the page builds changes and nothing else.
- A screenshot gives a pick or a quote, never both. A quote from a book keeps the book as its source. If both are wanted, the model has to return two things for one screenshot.
- Two screenshots of one quote give two lines. Joining them would mean rewriting the words, and the user removes a repeat in Obsidian.
