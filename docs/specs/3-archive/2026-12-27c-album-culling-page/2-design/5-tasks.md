---
created: 2026-12-27
updated: 2026-12-27
---

# Setup And Build Order

## The Repo

The repo holds one package at its root, named immich-keepers. It already holds this spec, LICENSE, a .gitignore, and an AGENTS.md that says where specs live.

The setup copies the user's obsidian-tyto repo, which sits beside this one, and the standard their quality-gates skill describes:

- bun@1.3.13 pinned in packageManager, and Prettier with the same settings.
- package.json scripts typecheck, test, test:coverage, lint, lint:fallow, format, report and verify, as in obsidian-tyto. `bun run verify` is the gate.
- Files from the samples folder of tyto-code-health 0.2.1: eslint.config.mjs, test-files.mjs, report.config.mjs, .fallowrc.jsonc, coverage-gate.mjs into scripts/, and build.yml into .github/workflows/.
- ON_CHANGE deleted from the ESLint config, as tyto-code-health's docs say to for React.
- vite.config.mts as in obsidian-tyto, less its obsidian alias.

What differs from that repo:

- react and react-dom 19.3, with @testing-library/react, in place of Preact. tsconfig.json sets jsx to react-jsx, with no jsxImportSource.
- `build` is `NODE_ENV=production bun build src/page/index.html --outdir dist --minify`. Bun bundles the script and styles that page links. Without NODE_ENV it bundles React's development build, twice the size and slower.
- `start` is `bun run build && bun src/main.ts`.
- @types/bun 1.5, with "types": ["bun"] in tsconfig.json. TypeScript 6 cannot find Bun without that setting.
- tsconfig.json includes vite.config.mts beside src, keeps allowJs, and sets moduleResolution to bundler. ESLint cannot read that config file otherwise.
- TypeScript 6, ESLint 10.17, typescript-eslint 8.74.0, Vitest 4.1.12, happy-dom 21.0.4, Prettier 3.10 and fallow 3.57.0, as tried below.
- .fallowrc.jsonc gains "entry": ["src/page/main.tsx"]. fallow does not follow the script tag in index.html, and finds src/main.ts through the start script.
- .gitignore covers .env, state/, dist/, node_modules/, coverage/ and reports/.

This setup was tried on 2026-12-27 in a scratch repo with a tested class, a server entry and a page. typecheck, the tests, lint, fallow and the build all passed. The CI workflow was not run.

## Build Order

Each step is one commit that passes `bun run verify`.

1. The setup above, .env.example, the AGENTS.md additions below, and ConcurrencyLimiter with its tests. Also src/page/index.html and a main.tsx showing the page's name, since the build and fallow both fail without them.
2. src/immich, with the shapes in src/wire that it uses.
3. src/server and src/main.ts, with album-contents.ts, trash-request.ts and trash-outcome.ts in src/wire.
4. src/culling and src/page-api.
5. src/compare.
6. App, AlbumPicker, AlbumView, AlbumGrid, OtherAlbums, useCullSession and useShortcuts: choosing, grouping and picking.
7. CompareView, PhotoTile, useFullSizePhotos and useViewport.
8. ReviewView, and the README.

fallow fails a file nothing reaches, and an unused index.ts is one. Write a package's index.ts in the step that first imports the package, listing only what that step uses. A class its own tests import passes without one.

## The README

It says what the page does, and that it is an unofficial project, not affiliated with Immich. Then it covers:

- Setup: Bun, copying .env.example to .env, and creating a key in Immich with the eight permissions in [3-server-and-immich.md](3-server-and-immich.md).
- Starting and stopping it, its address, and that it answers only on the same computer.
- The keyboard shortcuts, from [interfaces/6-page.md](interfaces/6-page.md).
- What a pick is: the tag "pick", which Immich also writes to the photo's .xmp file. Picks stay after a cull.
- Memory: roughly how much the default can use, and to lower FULL_SIZE_MEMORY_GB if the page is slow or the tab crashes.
- Trashing: it removes a photo from every album, and how to restore from Immich's trash within its set number of days.
- Starting again: deleting state/looked-at.txt offers every unpicked photo again.
- That it was written against Immich v4.0.1.
- The licence, MIT, followed by the line: "If you build on this, a link back is appreciated." That is a request, so the text in LICENSE stays unmodified.

## AGENTS.md

The file already holds the Skill Inputs table. Put this in place of its title, above the table:

```markdown
# Agent Guide

A local web page for culling an Immich album. Read the [README.md](README.md) first.

- src/immich and src/server run in Bun. Everything the page imports must stay free of them.
- Never commit an API key, a real photo, or an address or path from a real setup.
- Tests never call a real Immich.

## Review Tooling

- Gate: `bun run verify`
```

No Immich setup docs go stale, since its containers and ports do not change.
