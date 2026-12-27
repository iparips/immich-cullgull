---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- The list takes the shape set out in the requirements, which follows the picks already in the user's notes. If the note needs another shape, the instructions to the model and the text change.
- Several screenshots of one thing give one pick. If each screenshot should give its own line, the merging goes.
- "Archive" means Immich's archive, as elsewhere on this page. If it means deleting, the button moves them to the trash instead.
- The user pastes the text into Obsidian by hand. If the page should write to the note itself, it needs to know where the vault is.
- The user finds the screenshots by eye. If they are hard to find among photos, the grid needs a filter for screenshots.
- The list is not kept: leaving the screen or reloading loses it, and the screenshots can be read again. If it should be kept, the page must store it.
- The model describes only what the screenshot shows, and looks nothing up on the web. If a pick needs more, the page needs a search service too.
- The screen and its button say "weekly picks", never "picks" alone, since a pick is already a mark on a photo here. If the name still confuses, only the labels change.
- Sending the selected screenshots to Mistral is acceptable, whatever else they show. If not, the model has to run on the user's own computer.
- DeepSeek V4.1 Flash 1214 reads screenshots well enough. It is untested here. Mistral released it on 2026-12-22 and deprecated the version before it after two months. If it misreads them or is withdrawn, another of Mistral's image models takes its place in .env, and nothing else changes.
- After copying and archiving, the page goes back to the grid, where the undo button is. If the list should stay on screen in case the clipboard is overwritten, this screen needs an undo button of its own.
