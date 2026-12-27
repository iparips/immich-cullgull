---
created: 2026-12-27
updated: 2026-12-27
---

# Requirements Decisions

No open decisions. The user settled all four on 2026-12-27.

- [2-other-albums.md](2-other-albums.md) - D1: an unpicked photo that is also in another album is trashed, with its other albums named under it
- [3-grouping-and-picks.md](3-grouping-and-picks.md) - D2: photos are grouped by hand or automatically by time; D3: a pick is a tag
- [4-group-cull.md](4-group-cull.md) - D4: a group shows all its photos, and deleting the rest takes hidden photos but not ungrouped ones

## Assumptions

- Unculled means not picked, not in the trash, and not yet looked at. If that skips photos too eagerly, the rule for looked at has to change.
- A photo counts as looked at once the user moves on from a group it was compared in. If that proves too loose, marking becomes a deliberate key press.
- Groups, and what is hidden in them, last while the page is open and are not saved in Immich, unlike picks. If they should survive closing the page, they need somewhere to be stored.
- The automatic grouping starts with a gap of 10 seconds, which the user can change. If photos with no neighbour inside the gap should also be offered, they need a group of their own.
- A group of any size opens in one view. Some groups at that gap hold more than 4 photos, and a few hold dozens. If a large group is too small to judge on screen, the user hides photos until the rest are big enough.
- Hiding a picked photo does not unpick it, so it is kept. If hiding should also mean reject, the pick has to be cleared.
- An ungrouped photo is spared by its group's delete only. It is still unpicked, so deleting the rest of the whole album selects it for review like any other. If ungrouping should protect it there too, it needs a mark of its own.
- An ungrouped photo does not count as looked at, so a later automatic grouping can offer it again. If it keeps landing in the wrong group, the page must remember what was ungrouped.
- The rest, at album level, includes photos the user has not looked at, with the counts on the review screen as the safeguard. If unseen photos should be left out, the selection changes.
- Picks stay after a cull, and a photo picked in one album counts as picked in any other. If picks should belong to one album, a plain tag is not enough.
- Videos appear in the grid and can be picked, but not compared side by side. An unpicked video is trashed with the rest; if videos should be left alone, the selection skips them.
- The page is used on this Mac with a keyboard. If it is also wanted on a phone, both access and layout change.
- Immich's trash is on, with its default of 30 days. If it is off, the page must refuse to delete.
- Files that Lightroom also uses are not checked. If Lightroom reads the same files, they vanish from it when the trash empties.
- Large JPEGs are the case to design for: some are over 10 MB, and a 52 megapixel one takes about 200 MB of memory once open. If the page does not release photos the user has moved past, a long session slows the browser.
- Raw files are not catered for, since the page is for finished photos. A DNG file may have no full-size version in Immich, and then compares at preview size.
