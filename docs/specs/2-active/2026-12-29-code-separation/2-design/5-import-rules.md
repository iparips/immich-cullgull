---
created: 2026-12-29
updated: 2026-12-29
---

# Import Rules And Settings

Fallow keeps the sides apart. ESLint keeps each package behind its index, as today. Paths here are the new ones.

## Fallow: Which Side May Import Which

This goes in .fallowrc.jsonc, whose entry also becomes src/culling/page/main.tsx.

```jsonc
// The three sides of src. Shared serves the others, which never see each other, and only main.ts
// sees them all. posting has a rule before it has a folder. A file under src in no side is a finding.
"boundaries": {
  "zones": [
    { "name": "main", "patterns": ["src/main.ts"] },
    { "name": "culling", "patterns": ["src/culling/**"] },
    { "name": "posting", "patterns": ["src/posting/**"] },
    { "name": "shared", "patterns": ["src/shared/**"] },
  ],
  "rules": [
    { "from": "main", "allow": ["culling", "posting", "shared"] },
    { "from": "culling", "allow": ["shared"] },
    { "from": "posting", "allow": ["shared"] },
    { "from": "shared", "allow": [] },
  ],
  "coverage": { "requireAllFiles": true, "allowUnmatched": ["*.mjs", "*.mts"] },
},
```

- `fallow dead-code` checks boundaries, and lint:fallow already runs it. So the build and CI need no new command.
- The coverage setting closes a way round the rules: a file in a fourth folder could otherwise import from any side. The two patterns allow the config files at the repo root.
- With no src/posting folder, `fallow architecture` warns that the zone matches no files. It is not a finding, and `--quiet` hides it.

### What The Trial Showed

Each edit below made `fallow dead-code --quiet` exit 1 and name the file and line. Without one it exits 0.

- Shared importing culling: by value, by type alone, by a dynamic import, from a test and from a testUtils file
- Culling importing posting, and posting importing culling
- Culling importing src/main.ts
- A file in src/other

## ESLint: The Package Rule One Folder Deeper

The rule lists the folders under each side, and lets a side's name stand before the package's.

```javascript
// src holds one folder per side, and every folder in a side is a package, entered through its
// index.ts. testUtils is the exception: it has no index, and tests import it by path. src is read
// where ESLint runs, the repo root, so --assess-settings can load this file from the package.
const listFolders = (path) =>
  (existsSync(path) ? readdirSync(path, { withFileTypes: true }) : [])
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)

const SIDES = listFolders('src')
const PACKAGES = SIDES.flatMap((side) => listFolders(`src/${side}`)).filter(
  (name) => name !== 'testUtils',
)

// in no-restricted-imports, the first pattern
regex: `^(\\.{1,2}/)+((${SIDES.join('|')})/)?(${PACKAGES.join('|')})/(?!([^/]+/)*models/)(?!views$)`,
```

The second pattern, which refuses a package's own index, stays. The block's ignores becomes src/culling/testUtils/**, whose helpers import page files by path. The rule then covers src/shared/testUtils, so the Immich fakes stay under it as they are today.

No package may share its name with a side. The rule would then refuse src/main.ts importing that side's packages.

### What It Lets Through That Is Refused Today

A script compared the old and new patterns for every pair of files in src, 313,431 imports in all. The old pattern refuses 181,399 of them. The new one lets 528 of those through, in two groups:

- 511 import the Immich fakes, which become a testUtils helper. The rule lets any file import any helper by path, as today. Tests on both sides need these fakes, so this one is accepted.
- 17 go from a shared file to the culling index of the package it was split from. Fallow refuses those.

## Settings That Name A Path

| File            | Setting          | New value                                                             |
|-----------------|------------------|-----------------------------------------------------------------------|
| package.json    | bundle           | bun build src/culling/page/index.html, with every option unchanged    |
| .fallowrc.jsonc | entry            | src/culling/page/main.tsx                                             |
| vite.config.mts | setupFiles       | src/shared/testUtils/reset-browser.ts                                 |
| vite.config.mts | coverage.exclude | src/culling/page/main.tsx in place of src/page/main.tsx               |
| test-files.mjs  | TEST_FILES       | src/*/testUtils/**/*.{ts,tsx} in place of src/testUtils/**/*.{ts,tsx} |

The bundle still writes index.html at the top of dist. Bun still bundles 236 modules, and their code is the same in another order. src/main.ts does not move, so it still finds dist and state.

## AGENTS.md

These lines replace the one that starts "src/immich, src/levelling":

```markdown
- src has three sides. src/culling holds the culling page, its server and every rule about culling. src/shared holds only what posting will also use, with no culling rule in it. src/posting is reserved for posting photos, and has no code yet.
- Shared imports neither culling nor posting, and those two never import each other. src/main.ts may import any side, and no side imports it. `bun run build` fails on a breach and names the file.
- Each folder in a side is a package. Code outside it imports its index, a models file or the views index. testUtils is the exception: tests import it by path.
- immich and server on both sides, src/shared/mistral, and levelling, photo-ids and wiring in src/culling run in Bun. Everything the page imports must stay free of them.
```

README.md and docs/user name no path under src, so they stay.
