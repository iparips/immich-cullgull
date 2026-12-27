---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- "Reverse alphabetical" means Z to A, with numbers in names compared as numbers, so names that start with a year run newest first. If not, only the sort changes.
- Exactly one album is set apart at the top. If the user wants several recent ones, the list gains a short recent section.
- The menu holds only adding to an album. If it should also pick, cull or archive, its layout changes.
- The menu sits outside the grid console's four sections, View, Plan, Act and Undo, since adding neither marks a photo nor takes it out of the view. If it belongs in one, the console gains a button.
- A photo added by mistake is taken out in Immich. If the page's undo button should cover adding, undo needs a new kind of move and the key needs albumAsset.delete.
- Immich v4.0.1 allows adding with the two permissions named in the requirements, as its published API says. This is not tested against a running server. If it needs another, the README's list grows.
- The user said "moving" photos to the right place, and this is read as adding: the photos also stay in the album that is open. If they should leave it, the menu needs a second action and the key needs albumAsset.delete.
