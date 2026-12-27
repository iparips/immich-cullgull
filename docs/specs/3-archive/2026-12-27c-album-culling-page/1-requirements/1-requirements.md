---
created: 2026-12-27
updated: 2026-12-27
---

# Cull an album by picking keepers

## Motivation

The user culls an album by picking or rating a few photos and deleting the rest. Immich has no side-by-side view for this, and no way to select everything that was not picked. Favourites are not a substitute: many photos already carry one for other reasons.

The user's request was to compare a few similar-looking photos side by side and mark some with a flag or rating separate from favourites. Then they want to select all the unflagged photos in one go and delete them.

They later asked to trash the unpicked photos while looking at a group, to load full-size photos together, and to zoom and move them in step.

## In Scope

- A web page, separate from Immich and in a repo of its own, that works through Immich's API. It runs on the user's own computer and is not reachable from the internet.
- The user chooses an album and sees its photos in a grid.
- The user groups photos by hand, by selecting them in the grid.
- One action groups all the unculled photos in the album by the time they were taken, then selects the first group ready to compare. The details are in D2 and the assumptions in [the decisions](decisions/1-index.md).
- The page remembers which photos the user has looked at, even after it is closed. The automatic grouping skips them, so the user carries on where they left off.
- Opening a group shows all its photos side by side, whatever the number.
- The user can hide photos in a group to narrow the view, and show them again. A hidden photo is still in the group.
- The user can ungroup photos that were grouped wrongly. They leave the group and stay in the album.
- The user can zoom in and move the zoomed area. Every photo in the view follows, showing the same area at the same zoom.
- Opening a group loads the full-size versions of its photos at the same time. In a large group they load a few at a time.
- Each photo shows Immich's smaller preview until its full-size version is ready. It stays on the preview while drawn too small for full size to add detail.
- A photo opened below its true size to save memory says "Reduced detail", with the hint "Hide some photos to see the rest sharper". The label goes once the photo is open at true size.
- An optional setting in .env limits the memory used for full-size photos, in gigabytes.
- While looking at a group, "delete the rest" moves its unpicked photos to the trash, hidden ones included. The button states how many, and how many of those are hidden. It never touches ungrouped photos, per D4, and refuses when the group has no picks.
- Under each photo, the page names every other album it is in. This holds in the grid, the side-by-side view and the review before deleting.
- The user picks and unpicks photos from the keyboard, both in the side-by-side view and in the album grid. A pick is a flag, stored as a tag named "pick" per D3.
- Picks are stored in Immich, so closing the page loses nothing and the user can carry on later.
- Picking never changes a photo's favourite mark.
- One action selects every unpicked photo in the album and shows them for review, with a count. The user can take photos out of the selection.
- The review also counts the selected photos that are in other albums. Clicking that count shows only those.
- Confirming moves the selected photos to Immich's trash, never deleting them permanently. Trashing a photo removes it from every album it is in, per D1.
- With no picks in the album, the page refuses to select every unpicked photo.
- If a request to Immich fails, the page says how many photos moved and which are still in the album.
- A README covers setup, the API key permissions needed, the keyboard shortcuts, and how to restore from the trash. It says the project is unofficial and not affiliated with Immich.
- The code is open source under MIT, and holds nothing personal.

## Out of Scope

- An Immich plugin. The one bundled with v4.0.1 runs background steps on photos and adds no screens.
- Star ratings. The page starts with flags only, and leaves existing ratings alone.

## References

### Task

The first two paths are in a separate private repo.

- Immich's Compose file - open when checking which ports Immich uses. The page is not part of it
- An earlier Immich client - open when writing the Immich calls, for how to read every photo in an album on v4.0.1. An older one gets an empty list
- [rrajath/immich-cull](https://github.com/rrajath/immich-cull) - open when designing the compare view: it has synced zoom and time grouping, but marks rejects instead of keepers. GitHub finds no licence for it, so copy no code

### Architecture

- Immich's own trash documentation - open when settling what deletion affects
