---
created: 2026-12-27
updated: 2026-12-28
---

# Decisions: Give each view its own address

Twelve decisions, all settled. D9 is in the [design decisions](../../2-design/6-decisions.md).

- [2-back-button.md](2-back-button.md) - D1: going back never finishes a group. D4: going back retraces every photo
- [3-addresses.md](3-addresses.md) - D3: an address names a photo by its Immich ID. D5: the choice of unpicked photos is part of the address. D13: a group and selected photos share a path, and a group adds its ID
- [4-groups.md](4-groups.md) - D2: groups are kept in the browser. D6: a button deletes the group of the selected photo
- [5-leaving-a-view.md](5-leaving-a-view.md) - D7: every change of address adds a step. D8: going back to a finished group shows the grid
- [6-filters-and-weekly-picks.md](6-filters-and-weekly-picks.md) - D10: all the grid's filters are part of the address. D11: so is "Group by month", when changed. D12: reloading the weekly picks opens the grid, and says why

## Assumptions

- An address that leads nowhere is replaced by the one the page shows instead, so going back again moves on from it. If it kept its step, back would never get past it.
- With several photos selected, "Delete group" deletes every group they belong to. If it should take one photo only, the button is disabled for more.
- The list of albums is outside any album, so going there empties the undo button but keeps the groups. If undo should survive, it has to be stored too.
- The page stays at http://localhost:2285, on the user's own computer. If other devices were to open these addresses, the server would need a sign-in, which it does not have.
- A group is processed once the user finishes it with "Next group", with "Back to the grid", or by deleting its unpicked photos. If only deleting should count, finished groups would keep coming back.
- Groups are kept per album, in one browser, and with one album open in two tabs the last change wins. If other browsers should have them, the server has to store them.
- Zoom, the selection in the grid, the auto group tolerance, the order of the photos, and the filter and order of the list of albums are not part of an address. If they should survive a reload, they need somewhere to be kept.
