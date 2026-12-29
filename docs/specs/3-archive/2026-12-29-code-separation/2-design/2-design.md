---
created: 2026-12-29
updated: 2026-12-29
---

# Design: Separating the Code

## Goal

src splits into a culling side and a shared side, with a posting side reserved, and `bun run build` refuses imports that cross the wrong way. Nothing the user sees changes.

- [3-placement.md](3-placement.md) - the side each file of the four mixed packages goes to
- [4-interfaces.md](4-interfaces.md) - the classes that split, and every place that constructs one
- [5-import-rules.md](5-import-rules.md) - the Fallow and ESLint rules, the other settings and AGENTS.md
- [unit-tests/1-index.md](unit-tests/1-index.md) - where each test case goes
- [6-tasks.md](6-tasks.md) - the commits, in order
- [7-decisions.md](7-decisions.md) - nothing is open

The whole change was built in a throwaway copy of commit 65d7135, and passed every check in `bun run verify` but the formatter. The numbers in these files come from that copy.

## The Folders

```text
src/
├── main.ts
├── culling/
│   ├── compare, cropping, immich, levelling, page, page-api
│   ├── photo-ids, server, testUtils, wire, wiring
│   └── rules          # today's src/culling
└── shared/
    └── concurrency, immich, mistral, server, testUtils, wire
```

A package keeps its name and inner folders when it moves, with one exception. Today's src/culling becomes src/culling/rules, since src/culling/culling would say nothing. It would also clash with ESLint's package rule, which would read ./culling/server as a file inside a package named culling.

## Out Of Scope

- Any code in src/posting.
- Renaming a method, or changing what one does.
- A build rule keeping Bun-only code out of the page. AGENTS.md asks for that, as it does today.

## References

- [Requirements](../1-requirements/1-requirements.md) and [their decisions](../1-requirements/2-decisions.md)
- src/immich/albums/album-reader.ts:44, 62, 78 - the three methods that leave AlbumReader (Immich)
- src/immich/image-reader.ts:14 - ImageReader.readWholePicture (Immich)
- src/server/static-files.ts:19, 27 - the /album/ rule
- src/main.ts:86 - builds every service; :108 builds PageServer (Server)
- eslint.config.mjs:8-14, 71, 78 - the package rule
- .fallowrc.jsonc:4, test-files.mjs:3, package.json:13, vite.config.mts:8, 19 - paths under src
