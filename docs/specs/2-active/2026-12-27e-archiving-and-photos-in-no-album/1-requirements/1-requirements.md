---
created: 2026-12-27
updated: 2026-12-27
---

# Archive photos, and cull those in no album

## Motivation

The page opens one album at a time, from a list with no filter and a fixed order. Photos that were never put in an album cannot be culled at all.

Pick and cull are also the only two choices. A photo worth keeping, but not worth seeing in Immich's timeline, fits neither.

## In Scope

### The list of albums

- A text field filters the albums by name, ignoring case.
- A sort order: newest or oldest album, name in either direction, most or fewest photos. It starts at newest first.

### Photos in no album

- A button above the list opens photos that Immich shows at its /photos page but that are in no album, per D1 in [the decisions](decisions/1-index.md).
- They are grouped, compared, picked and culled as an album's photos are.
- The grid has no "Delete the unpicked" here, per D5. Photos are deleted with "Delete the rest" in a group, or by culling them and pressing "Delete the culled".
- A photo added to an album in Immich after the page read the list is not deleted.

### Year and order

These work in every album, and matter most for photos in no album, which can be many.

- A list of years, each with its number of photos. Choosing one shows only that year's photos.
- "Group by time" and "Delete the unpicked" keep to the chosen year. "Delete the culled" takes every culled photo, whatever the year.
- The photos show oldest or newest first, and groups are numbered in the same order.

### Archiving

- Each photo has an Archive button when viewed alone or compared, beside Pick and Cull. Shift+A does the same.
- Pressing it again takes the photo back out of the archive.
- The grid says which photos are archived.
- A photo is picked, culled or archived, never two at once, per D2.
- "Delete the rest" and "Delete the unpicked" leave archived photos alone, per D3. An archived photo does not count as the pick they need, per D4.
- Archiving needs one more permission on the Immich API key, asset.update. The README says so.

## Out of Scope

- An Archive button in the grid. The user asked for it when viewing and comparing.

## References

### Task

- src/server/mark-repository.ts - open first: it decides what a photo's mark is, and what changing it does in Immich
- src/server/rest-trasher.ts - open when changing what a delete leaves alone
- src/immich/scope-filter.ts - open when changing which photos count as being in no album
- src/page/hooks/albums/album-sorter.ts - open when changing the sort orders

### Project

- [View addresses](../../2026-12-27d-view-addresses/1-requirements/1-requirements.md) - open when giving the photos in no album an address. That spec was written before this view existed
