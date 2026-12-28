---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions

No decision is open. D1 to D5 are in [the requirements' decisions](../1-requirements/decisions/1-index.md).

## Assumptions

- The crop tool needs no address of its own, for the reasons in [4-in-the-album.md](4-in-the-album.md#the-crop-tool-has-no-address). If one is wanted, AlbumAddress gains a kind and PhotoScreen reads it in place of its own state.
- Immich takes longer to redraw a photo than the page's server takes to ask for its details once. If it were faster, a crop moved without changing its size would wait 30 seconds and then say that it is not redrawn yet.
- 30 seconds is enough for a redraw, and 60 for Immich to read a new photo. On a server busy with an import, a redraw may show late, and a new photo may be taken back and have to be saved again.
- Immich reads the XMP in a JPEG as exiftool-vendored 39.6.0 does with Immich's options. Every detail was read from a trial file, but never by a running Immich: one it misses can be sent afterwards with asset.update, except for the camera's.
- Only one page changes the photo while it is saved. An edit made in Immich in those seconds is lost to the crop, but Undo brings back the edits the page read.
- A tilted PNG with transparent parts gets a white background, since JPEG has none. If that matters, the file format has to follow the original's.
