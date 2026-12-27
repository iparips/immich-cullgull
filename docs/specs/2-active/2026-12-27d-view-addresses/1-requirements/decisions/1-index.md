---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Give each view its own address

Three open decisions and two settled ones. D2 blocks the design.

- [3-addresses.md](3-addresses.md) - open. D2: what a group's address opens after a reload. D3: how an address names a photo. D5: whether "Show unpicked" is part of the address
- [2-back-button.md](2-back-button.md) - settled. D1: going back never finishes a group. D4: going back retraces every photo

## Assumptions

- "Next group" adds no step for the back button, unlike the next photo, because the group before it is finished and gone. Going back from the new group leads to the view before the first one. If the user wants to retrace groups too, finished groups have to be kept.
- The list of albums is outside any album, so going there drops the groups and "Undo delete", as "Choose another album" does. If they should survive, the page has to hold several albums at once.
- The page stays at http://localhost:2285, on the user's own computer. If other devices were to open these addresses, the server would need a sign-in, which it does not have.
- Zoom, the selection in the grid and the gap in seconds are not part of an address. If they should survive a reload, they need somewhere to be kept.
