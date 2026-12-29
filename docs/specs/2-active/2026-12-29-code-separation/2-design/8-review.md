---
created: 2026-12-29
updated: 2026-12-29
---

# Design Review Notes

## Design Review

2026-12-29. Verdict: not ready, with spec edits needed. All are made, so the stage is now ready. The reviewer also built the design in a copy, and its checks passed after commits 1 to 5.

### Des-1: ESLint stopped checking the Immich fakes [fixed]

Moving src/immich/tests/fakes.ts into testUtils took it out of the package rule, so a wrong import there passed the build. 5-import-rules.md claimed nothing got through.

Fixed: only src/culling/testUtils is exempt, and the fakes use the shared index. A trial refused a planted import. The section now says what the rule does let through.

### Des-2: Changed methods had no heading in the test plan [fixed]

Seven existing methods, StaticFiles.read (Server) among them, had only a bullet or a table row.

Fixed: each has a heading, pseudocode and outline in unit-tests/3-changed-methods.md.

### Des-3: FoundAlbum was said to be in all three readers [fixed]

OtherAlbumsReader (Immich, new) reads AlbumSummary, so it needs none.

Fixed: 4-interfaces.md names the two files that declare it.

### Des-4: Wrong module count [fixed]

5-import-rules.md said 230 modules, and Bun reports 236.

Fixed: the count is corrected.

### Des-5: Formatting rules were broken [fixed]

One file passed 120 lines, one needed a table of contents, and some class names lacked their system or the new marker.

Fixed: the test plan is split, 4-interfaces.md has five sections, and the names are marked.

### Des-6: Methods named without their class [fixed]

The test plan named sendJson, listAlbums and others alone.

Fixed: each now names its class.

### Des-7: Index exports of the new classes were not stated [fixed]

Only AlbumReadersFactory (Wiring, new) was said to be exported.

Fixed: 4-interfaces.md says every new class is exported from its package's index.
