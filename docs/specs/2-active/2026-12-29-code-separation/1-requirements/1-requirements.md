---
created: 2026-12-29
updated: 2026-12-29
---

# Separate the culling code from code that posting will share

## Motivation

Cullgull is to gain a second job: posting photos from an album to Pixelfed and Instagram. Today src is a flat list of packages, and some mix general code with culling rules. In src/immich, the class that moves photos to the trash sits beside the one that reads images.

Adding posting to that list would hide which code serves which job. It would also let posting code import the class that deletes photos. Splitting first keeps the move apart from new behaviour, so any change the user notices is a fault.

## In Scope

### The folders

- src/culling holds the culling page, its server, and every rule about culling.
- src/shared holds only what posting will also use, with no culling rule in it.
- src/posting is reserved. This work creates no code there.
- src/main.ts stays where it is, and starts the culling side.

### Which code goes where

| Today                        | Shared                                                                                                                                        | Culling                                                                                                                                                                     |
|------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| src/mistral, src/concurrency | All                                                                                                                                           | -                                                                                                                                                                           |
| src/immich                   | Sending requests, errors, searching, building photos, reading images, reading and setting tags, listing all albums, reading an album's photos | Trashing, archiving, favourites, uploading, crops, a photo's crop details, adding to and removing from albums, listing the albums a user may add to, a photo's other albums |
| src/wire                     | The types the shared code names                                                                                                               | The rest                                                                                                                                                                    |
| src/server                   | Serving static files, the logger type                                                                                                         | The rest, the request guard and settings included                                                                                                                           |
| src/testUtils                | Helpers that shared code's tests use                                                                                                          | The rest                                                                                                                                                                    |
| Every other package          | -                                                                                                                                             | All, screenshot summaries included                                                                                                                                          |

Three classes hold work from both columns, so each splits:

- AlbumReader (Immich): AlbumReader.listAlbums and AlbumReader.readPhotos are shared. AlbumReader.listAddable, AlbumReader.listAddableOf and AlbumReader.readOtherAlbums are culling.
- ImageReader (Immich): ImageReader.readImage is shared. ImageReader.readWholePicture serves only cropping, so it is culling.
- StaticFiles (Server) knows the culling page's /album/ address, so that rule moves out of it to the culling side.

Only cropping uses Poller (Concurrency) today. It is shared because posting must wait for Instagram to process each upload.

### The import rules

- Shared imports neither culling nor posting.
- Culling and posting never import each other.
- src/main.ts may import any side. No side imports src/main.ts.
- `bun run build` fails on a breach, and names the file.
- Packages keep the rule ESLint enforces today: code outside a package enters it through its index, a models file or the views index.
- Code the page imports stays free of code that runs only in Bun, as AGENTS.md asks today.

### What stays the same

- Everything the user sees and does, every address, and every request to Immich and Mistral.
- The commands in package.json, the port, the settings in .env and the files in the state folder.
- What the browser has stored, so saved groups and the thumbnail size survive.
- Every existing test case. A test changes only its imports, its location, and the class it names where that class split.
- The quality limits. None is loosened, and no ignore is added.

### Docs

AGENTS.md describes the three folders and the import rules, in place of its line naming today's packages. Archived specs keep the old paths.

## References

### Task

- src/immich/index.ts - open first: every Immich class to place
- src/immich/albums/album-reader.ts - open when splitting the reader
- src/server/static-files.ts - open when moving the /album/ rule out
- eslint.config.mjs - open when moving packages: its package rule reads only the folders directly under src, and names testUtils
- test-files.mjs - open when moving testUtils: the lint and coverage settings find test helpers through its pattern, which matches only src/testUtils
- .fallowrc.jsonc - open when adding the import rules, and for the page's entry path
- package.json and vite.config.mts - open when moving the page, whose path both name. The second also names a testUtils file

### Project

- [Architecture of photo cross-posting](../../../1-ideas/2026-12-29-idea-photo-cross-posting/4-architecture.md) - open for what the posting side will need from shared
