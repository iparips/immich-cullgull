---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Give each view its own address

One open decision, not blocking, and five settled ones.

- [4-groups.md](4-groups.md) - D6, open: how the user gets rid of groups. D2, settled: groups are kept in the browser
- [3-addresses.md](3-addresses.md) - settled. D3: an address names a photo by its Immich ID. D5: "Show unpicked" is part of the address
- [2-back-button.md](2-back-button.md) - settled. D1: going back never finishes a group. D4: going back retraces every photo

## Assumptions

- "Next group" adds no step for the back button, unlike the next photo, because the group before it is finished and gone. Going back from the new group leads to the view before the first one. If the user wants to retrace groups too, finished groups have to be kept.
- The list of albums is outside any album, so going there drops "Undo delete", as "Choose another album" does. The groups are kept. If "Undo delete" should survive too, it has to be stored with them.
- The page stays at http://localhost:2285, on the user's own computer. If other devices were to open these addresses, the server would need a sign-in, which it does not have.
- A group is processed once the user finishes it with "Next group", with "Back to the grid", or by deleting the rest. If only deleting should count, finished groups would keep coming back.
- A comparison of selected photos is kept like a group, so a reload shows it again. If it is not, its address opens the grid.
- Groups are kept per album, in one browser. Another browser does not have them, and with one album open in two tabs, the last change wins. If either matters, the server has to store them.
- Zoom, the selection in the grid and the gap in seconds are not part of an address. If they should survive a reload, they need somewhere to be kept.
