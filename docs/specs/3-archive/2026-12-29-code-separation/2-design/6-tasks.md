---
created: 2026-12-29
updated: 2026-12-29
---

# Build Order

Six commits. Each passes `bun run build` on its own. The splits come first, in today's folders, so the move that follows changes only paths and imports.

1. Split PageFileReader (Server, new) from StaticFiles (Server), with its tests. PageServer (Server) and src/main.ts take it.
2. Split WholePictureReader (Immich, new) from ImageReader (Immich), with its tests. LevelledPhotoMaker (Server), CropServiceFactory (Wiring) and the crop fakes take it.
3. Split AddableAlbumReader and OtherAlbumsReader (Immich, new) from AlbumReader (Immich), with their tests. AlbumReadersFactory (Wiring, new) comes with them.
4. Move every file to its side, per [3-placement.md](3-placement.md). The same commit changes the five settings and ESLint's package rule, per [5-import-rules.md](5-import-rules.md), since the build fails without them.
5. Add Fallow's boundaries.
6. Update AGENTS.md.

## Making The Move

- Move src/culling to src/culling/rules by way of a temporary folder, since src/culling is also the new parent.
- Script the import paths rather than editing them by hand: 550 or so files change. Resolve each relative import to its file, map both ends to their new places, and write the new relative path.
- An import from the index of src/immich or src/server can name exports of both sides, so it becomes two imports.
- A culling file that imports a shared Immich or server file by path imports the shared index instead.
- Run Prettier over src afterwards, since the longer paths wrap some lines.
- Stage it all and read `git diff --cached -M --summary`. In the trial git showed 562 renames. The three files it did not pair were the two new shared indexes and chosen-album.ts, four lines long, two of them imports.

## Checks That Are Easy To Miss

- src/main.ts sits one line under ESLint's limit of 120 after commit 3, and at 112 after the move.
- After commit 5, add a wrong import, see `bun run lint:fallow` fail and name the file, then undo it.
- Count the tests after each commit: 1906 after commits 1 and 2, and 1907 from commit 3 on.
