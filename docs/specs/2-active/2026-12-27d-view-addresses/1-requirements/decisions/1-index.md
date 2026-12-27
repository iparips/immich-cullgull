---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Give each view its own address

Five open decisions. D1 and D2 block the design.

- [2-back-button.md](2-back-button.md) - D1: whether going back finishes a group. D4: whether going back retraces every photo
- [3-addresses.md](3-addresses.md) - D2: what a group's address opens after a reload. D3: how an address names a photo. D5: whether "Show unpicked" is part of the address

## Assumptions

- The list of albums is outside any album, so going there drops the groups and "Undo delete", as "Choose another album" does. If they should survive, the page has to hold several albums at once.
- The page stays at http://localhost:2285, on the user's own computer. If other devices were to open these addresses, the server would need a sign-in, which it does not have.
- Zoom, the selection in the grid and the gap in seconds are not part of an address. If they should survive a reload, they need somewhere to be kept.
