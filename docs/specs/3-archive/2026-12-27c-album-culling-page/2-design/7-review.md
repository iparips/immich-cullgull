---
created: 2026-12-27
updated: 2026-12-27
---

# Design Review Notes

## Design Review

2026-12-27. The reviewer's verdict was not ready. All eleven findings are fixed, so the stage is ready to build.

### Des-1: Build step 1 could not pass the gate [fixed]

The build and fallow both fail with no src/page, which step 3 added. A scratch run confirmed the build error.

Fixed: step 1 now adds a small index.html and main.tsx.

### Des-2: Build step 2 could not pass fallow [fixed]

Three shapes in src/wire are first used by src/server, so fallow reports them as unused files.

Fixed: step 3 now adds them.

### Des-3: Personal details would enter a public repo's history [fixed]

The spec named real albums and counted the library. Nothing removed them before the spec's first commit in the new repo.

Fixed: the user settled it as D8 in [6-decisions.md](6-decisions.md), and the details came out before the first commit.

### Des-4: useViewport tests relied on what happy-dom lacks [fixed]

Its WheelEvent drops clientX, elements measure 0, and a ResizeObserver never fires.

Fixed: the test index names a stand-in for each, all tried.

### Des-5: Wrong claim about createImageBitmap [fixed]

happy-dom 21.0.4 has the function, but it cannot open a file.

Fixed: the test index says so.

### Des-6: Two answers for a photo picked after the page loaded [fixed]

The diagram moved to the next group. The other files stayed and reloaded the album.

Fixed: the diagram now stays whenever any photo is kept.

### Des-7: Gaps in the test plan [fixed]

ReviewView's disabled cases were missing, one PhotoPlacement.getMaxZoom case contradicted its formula, and some headings covered several methods.

Fixed: the cases are added or corrected, and each method and component has its own heading.

### Des-8: A checkable assumption [fixed]

Whether picks survive Immich rereading metadata can be read in its source, metadata.service.ts lines 396 and 646-656. They do.

Fixed: it moved from the assumptions to [3-server-and-immich.md](3-server-and-immich.md).

### Des-9: Setup left out settings its trial used [fixed]

TypeScript 6 cannot find Bun without the types setting, and versions were missing.

Fixed: [5-tasks.md](5-tasks.md) gives both.

### Des-10: Formatting [fixed]

Three files needed a table of contents, some bullets ran past two sentences, and class names lacked a system marker.

Fixed: sections are regrouped under five or fewer headings, and long bullets are split. The marker stays as one statement at the top of [2-design.md](2-design.md), as the archived album duplicate finder spec does.

### Des-11: Methods named without their class [fixed]

Fixed: AssetSearcher.findPhotos, PickRepository.readPickedIds, AlbumReader.readPhotos and FullSizeLoader.setShown are named in full.
