---
created: 2026-12-28
updated: 2026-12-28
---

# Design: Cull With X, One Photo Or Many

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [New Interfaces](#new-interfaces)
5. [Changed Files](#changed-files)
6. [Logging](#logging)
7. [Unit Tests](#unit-tests)
8. [Build Order](#build-order)
9. [References](#references)

## Goal

X culls and U takes the cull off, as in Lightroom. In the album grid, both act on every selected photo. Every type named here belongs to Immich Keepers, in src/page.

## Behaviour Change

| Concern                      | Today                          | New                                       |
|------------------------------|--------------------------------|-------------------------------------------|
| Cull key                     | C                              | X, and C does nothing                     |
| Cull key on a culled photo   | Takes the cull off             | Nothing                                   |
| U in the grid and one photo  | Nothing                        | Takes the cull off                        |
| Cull key, 2 or more selected | Culls the focused photo        | Culls every selected photo not yet culled |
| U, 2 or more selected        | Nothing                        | Takes the cull off every culled one       |
| Bring back the culled        | Shift+C                        | Shift+X, and Shift+C does nothing         |
| U side by side               | Takes a photo out of the group | The same                                  |
| Requests to Immich           | One per photo                  | The same                                  |

## Behaviour Sequence

```mermaid
sequenceDiagram
    actor User
    participant Grid as GridActions [Keepers]
    participant Keys as CullShortcuts [Keepers, new]
    participant Session as CullSession [Keepers]

    alt "Today"
        User->>Grid: press C
        Grid->>Session: toggleMark
        Note over Session: the focused photo only
    else "New"
        User->>Grid: press X or U
        Note over Grid: two or more selected gives the selection, otherwise the focused photo
        rect rgba(46, 160, 67, 0.35)
            Grid->>Keys: build
            Keys-->>Grid: Shortcuts
        end
        alt "X"
            rect rgba(46, 160, 67, 0.35)
                Keys->>Session: toggleMark
            end
            Note over Keys: once for each photo not culled
        else "U"
            rect rgba(46, 160, 67, 0.35)
                Keys->>Session: toggleMark
            end
            Note over Keys: once for each culled photo
        end
    end
```

Arrows: calls, from caller to callee. Green: calls the change adds. GridActions builds the shortcuts on each render, before the press.

## New Interfaces

The new file src/page/hooks/cull-shortcuts.ts holds the two keys that the grid and the photo view share. It sits beside ZoomShortcuts, which is shared the same way.

```typescript
// src/page/hooks/cull-shortcuts.ts
export class CullShortcuts {
  /** X culls those of these photos not culled yet, and U takes the cull off the rest. */
  static build(session: CullSession, photoIds: readonly string[]): Shortcuts {}
}
```

The returned Shortcuts holds the keys x and u. Both call CullSession.toggleMark with 'culled', choosing photos by session.state.album.culledIds. That call already turns a favourite back into a pick.

No constructor or existing signature changes.

## Changed Files

The edits to existing code and the README text are in [4-changed-files.md](4-changed-files.md).

## Logging

None. The page logs nothing today, and a failed save already shows its message on the page.

## Unit Tests

The test plan is in [2-unit-tests.md](2-unit-tests.md).

## Build Order

One commit, since the repo's checks reject code that nothing uses: CullShortcuts, the three views, the labels, the tests and the README. Run `bun run verify` before it.

## References

- [1-requirements.md](../1-requirements/1-requirements.md) - what each key does
- src/page/hooks/zoom-shortcuts.ts:7 - the class to copy the shape of
- src/page/hooks/grid/grid-actions.ts:72 - GridActions.buildShortcuts, with the c entry at line 84
- src/page/hooks/photo/photo-actions.ts:68 - PhotoActions.buildShortcuts, with the c entry at line 75
- src/page/hooks/side-by-side/compare-actions.ts:71 and 81 - the Shift+C and c entries
- src/page/views/side-by-side/compare-toolbar.tsx:23 and 26 - the two labels
- README.md:73, 75, 82 and 113 - the table rows and the Culls bullet
