---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review

## Build Review

2027-01-02. The verdict was not ready, with 2 findings. Both are fixed, so the build is ready.

### Build-1: 13 classes of the pages reach the server and had no header [fixed]

The requirements cover a class that calls others through a function it was given, and leave out only components and hooks. GridActions (Culling) in src/culling/page/hooks/grid/grid-actions.ts calls the session, whose functions lead to PageApi (Culling). TextSaver (Posting) saves through a function that leads to PostsApi (Posting). The handoff names neither as a departure.

Fixed: a header on each, listed here with what it reaches.

| Class                                                                                                       | Cullgull's server | Browser localStorage |
|-------------------------------------------------------------------------------------------------------------|-------------------|----------------------|
| CompareActions, GridActions, PhotoActions, CropActions, UndoShortcut (Culling)                              | reads, writes     | reads, writes        |
| GroupComparison, SelectionComparison, SelectionActions, MoveAction, MoveActionFactory (Culling)             | reads, writes     | writes               |
| CullShortcuts (Culling)                                                                                     | writes            | writes               |
| TextSaver, UngroupedShortcuts (Posting)                                                                     | writes            | -                    |

### Build-2: Three diagrams left out uses between classes they draw [fixed]

- src/culling/compare/index.ts drew Viewport and LayerChooser (Culling) alone. PhotoPlacement uses the first, and the second uses DecodedPhoto.
- src/culling/rules/index.ts left out that PhotoFilter uses PhotoMarks (Culling).
- src/shared/photo-grid/index.ts left out that GridScreen builds DrawnPhotos, and that usePhotoGrid uses GridListing (Shared).

Fixed: the arrows are drawn.

### Checks

| Check             | Result                                                                                                                                                |
|-------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1 and Build-2. Every index has a diagram, and AGENTS.md has its line                                                                            |
| Unrequested edits | Pass. With comments taken out, all 159 changed files in src match the base                                                                            |
| New branch tests  | Not applicable: no branch is new. See [4-review-test-coverage.md](4-review-test-coverage.md)                                                          |
| Comments          | Build-1 and Build-2. A script followed the calls to Immich, the database and files. Calls to Pixelfed, the page's server and given functions were read |
| Leftovers         | Pass                                                                                                                                                  |
| Rules             | Pass. No test changed, so the unit test rules were not loaded                                                                                         |
| Repo rules        | Not applicable: the repo names no review rules                                                                                                        |
| Suppressions      | Not applicable, for the same reason                                                                                                                   |
| Line moves        | Not applicable: no code moved, and the handoff lists no finding cleared                                                                               |
| Gate              | Pass: `bun run build`, after the last fix in src                                                                                                      |
