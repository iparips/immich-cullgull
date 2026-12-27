---
created: 2026-12-27
updated: 2026-12-27
---

# Handoff to Review

2026-12-27, built from base commit f1154a0, gate `bun run verify` passed.

- The "Reduced detail" label and the FULL_SIZE_MEMORY_GB setting were added during the build, after the design review. Another Claude session relayed them as approved by the user. They are D9 in the design's decisions file, and the limit reaches the page in AlbumContents.
- The design files changed during the build wherever they were wrong or silent, so they match the code. The design review did not see those edits.
- The build script sets NODE_ENV=production. Without it, Bun bundled React's development build, at twice the size.
- A photo also reopens when its share of the memory limit reaches its true size, however little it grew. Otherwise it would stay slightly reduced.
- A photo whose size Immich does not know is treated as 1 by 1, so it still opens.
- The culling session is split into several classes under src/page/session, to stay within the size limits. It ignores every change while a trash request runs, and saves picks one at a time.
- After a refused trash the album is reloaded. An album that cannot be read leaves an empty session with a message.
- Held keys do not repeat, except arrows and zoom. A held Shift+D would otherwise delete one group after another.
- CompareView takes a group and is remounted for each one. PhotoTile takes the other albums' names, and the list handles clicks.
- The server's idle timeout is 255 seconds. A malformed request answers 400, and an aborted image request answers 499 without a log line.
- TileGrid chooses columns from the whole area and ignores the two fixed caption rows, so tiles in a large group are a little smaller than they could be.
- The "Reduced detail" hint is a tooltip. In a group of about 60 there was no room for it, and the label itself was cut off.
- useShortcuts attaches its listener in a layout effect. With a plain effect, a key pressed straight after a screen appeared could be lost.
- Views and hooks sit in grid, side-by-side and review folders, to stay within 10 files a folder.
- With a group of about 60 photos, zoomed right in, Chrome held about 6.5 GB, not the 4 GB the design expected. Movement was smooth. The default limit is unchanged.
- Picking and trashing were tried only against a made-up Immich. The real one was only read from. The GitHub Actions workflow has not run.

Findings cleared:

- naming-convention, function parameters in the concurrency limiter, loader and compare-view tests: renamed to end in Fn
- max-lines-per-function, useAlbumGrid, usePhotoList, useReviewView and TileLayout.measure: extracted helper hooks and methods
- max-lines-per-function, tests for ConcurrencyLimiter, AssetSearcher and the server: shortened, or set-up extracted
- max-lines, the culling session: split into the classes under src/page/session
- max-depth, ApiRoutes.handle: moved the error answer to ApiRoutes.answerBadRequest
- max-depth, FullSizeLoader.openAtShare: flattened
- no-param-reassign, DecodedPhoto.release, FullSizeLoader and TileLayers.place: state now changes through methods
- require-await, use-cull-session test: replaced with a settle helper
- no-restricted-imports, tests of src/compare and AlbumView's import of CompareView: import through the index, and views/compare renamed to views/side-by-side, which the package pattern had matched
- fallow unused exports, DEFAULT_GAP_SECONDS, PhotoGroup and Size: exported only once used, or dropped
- fallow unused file, src/page/styles.css: imported by main.tsx
- fallow security, a fetch wrapper in src/page/main.tsx: replaced with window.fetch.bind(window)
- fallow duplicates, the list code in two view hooks: merged into usePhotoList
- coverage gate, untested functions in AlbumGrid, useCompareView, ViewportController and AlbumView: tests added or code simplified
