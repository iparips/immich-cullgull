---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Grid Filters

What the user has settled about the grid's filters, and what is still open.

- [2-marks-filter.md](2-marks-filter.md) - D1 to D3, settled: a dropdown, Starred or Picked meaning either one, and Unpicked still including culled photos
- [3-orientation.md](3-orientation.md) - D4, settled: "Delete the unpicked" ignores the orientation, and says how many photos the filters hide

## Assumptions

- "Auto group (A)" and its tolerance belong in the group block, beside "Group by month". One makes groups for comparing and the other adds month headings. If they should stand apart, the section needs a fourth block.
- A gap alone separates the blocks, with no headings or lines. If the gap does not read clearly, small headings are a further edit.
- The label is "Starred", though the README says "favourite" for the same thing. If the words should match, only the label or the README's text changes.
- Unstarring a photo while Starred is chosen hides it at once, as unpicking does under Picked. If it should stay until the filter changes, the grid must remember what it was showing.
- A square photo is neither landscape nor portrait, so it shows only under All orientations. The same goes for a photo whose size Immich does not give. If the frame shows square photos well, Landscape must take them in.
- "Auto group" ignores the orientation too, since the user's reason for the delete holds for it. If it should keep to what shows, a burst with both orientations is grouped without its hidden photos.
- "Delete the culled" ignores the orientation, as it ignores the year, and its button gives no hidden count. The user asked for one on the unpicked button only. If both need it, the second button's label changes too.
