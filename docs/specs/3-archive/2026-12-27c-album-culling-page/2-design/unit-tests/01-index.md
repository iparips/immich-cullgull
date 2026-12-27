---
created: 2026-12-27
updated: 2026-12-27
---

# Unit Tests

Vitest, run by `bun run test`, in the stack D5 settles. Under each method come its logic, then its test outline.

- [02-immich-requests.md](02-immich-requests.md) - ImmichRequestSender, AssetSearcher, AssetTrasher and ImageReader
- [03-immich-albums-and-picks.md](03-immich-albums-and-picks.md) - AlbumReader and PickRepository
- [04-server-rules.md](04-server-rules.md) - ServerConfig, RequestGuard, LookedAtRepository and StaticFiles
- [05-server-routes.md](05-server-routes.md) - RestTrasher, ApiRoutes and PageServer
- [06-groups.md](06-groups.md) - PhotoGroup, TimeGrouper and GroupRest
- [07-album-and-review.md](07-album-and-review.md) - CullAlbum and RestSelection
- [08-cull-state.md](08-cull-state.md) - CullState
- [09-zoom.md](09-zoom.md) - Viewport and PhotoPlacement
- [10-opening-photos.md](10-opening-photos.md) - TileGrid, PixelBudget, DecodedPhoto, LayerChooser and PhotoDecoder
- [11-full-size-loader.md](11-full-size-loader.md) - FullSizeLoader
- [12-page-api.md](12-page-api.md) - PageApi
- [13-page-hooks.md](13-page-hooks.md) - useCullSession, useFullSizePhotos, useViewport and useShortcuts
- [14-grid-components.md](14-grid-components.md) - App, AlbumPicker, AlbumView, AlbumGrid and OtherAlbums
- [15-compare-and-review-components.md](15-compare-and-review-components.md) - CompareView, PhotoTile and ReviewView
- [16-concurrency.md](16-concurrency.md) - ConcurrencyLimiter

## Conventions

- Tests sit in a tests folder in each package, such as src/immich/tests/album-reader.test.ts. Builders sit in src/testUtils: aPhoto, aGroup and aCullSession.
- The default environment is happy-dom, set in vite.config.mts.
- Every test under src/immich and src/server opens with `// @vitest-environment node`. In happy-dom, a Request silently drops its Host and Origin headers, so the RequestGuard tests would pass for the wrong reason.
- No test calls Immich. ImmichRequestSender takes a fake fetchFn, and other classes take a fake of the collaborator they are given.
- happy-dom cannot open images or draw on a canvas. PhotoDecoder's tests replace createImageBitmap with vi.stubGlobal, and spy on HTMLCanvasElement.prototype.getContext.
- happy-dom does no layout, so every element measures 0. The useViewport tests spy on HTMLElement.prototype.getBoundingClientRect.
- happy-dom never fires a ResizeObserver. Tests stub it with a class that keeps the callback, and call that themselves.
- A happy-dom WheelEvent drops clientX and clientY. Tests set them with Object.defineProperty before dispatching.
- LookedAtRepository and StaticFiles use a real temporary folder.

Each of these stand-ins was tried in happy-dom 21.0.4 and works.

src/main.ts and src/page/main.tsx only wire things together, and stay out of coverage. test-files.mjs feeds that list, so vite.config.mts names the two separately.
