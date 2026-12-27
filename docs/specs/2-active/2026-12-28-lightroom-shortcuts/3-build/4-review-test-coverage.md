---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every new branch is tested directly, and every scenario in the test plan has its test.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Grid["GridActions [Keepers]<br/>buildShortcuts, getSelectedOrFocused (new)<br/>Responsibility: decide what each key does in the grid"]
    Photo["PhotoActions [Keepers]<br/>buildShortcuts<br/>Responsibility: decide what each key does with one photo open"]
    Compare["CompareActions [Keepers]<br/>buildShortcuts, buildPhotoShortcuts<br/>Responsibility: decide what each key does side by side"]
    Toolbar["CompareToolbar [Keepers]<br/>two labels<br/>Responsibility: show the side-by-side buttons"]
    Keys["CullShortcuts [Keepers, new]<br/>build<br/>Responsibility: hold the X and U keys two views share"]
    Session["CullSession [Keepers]<br/>unchanged<br/>Responsibility: change and save marks"]

    Grid --> Keys
    Photo --> Keys
    Grid --> Session
    Photo --> Session
    Keys --> Session
    Compare --> Session
    Toolbar --> Compare
```

Arrows: uses-relationship (client to supplier).

## CullShortcuts

### build

```text
build(session, photoIds)
  x: for each photo
    [y] not culled -> CullSession.toggleMark(id, 'culled')
    [y] culled -> left alone
  u: for each photo
    [y] culled -> CullSession.toggleMark(id, 'culled')
    [y] not culled -> left alone
```

- cull-shortcuts.test.ts: culls the others with X, and takes the cull off that one alone with U

Gaps: none.

## GridActions

### buildShortcuts And getSelectedOrFocused

```text
buildShortcuts(focusedId)
  [i] no focus -> no X or U
  a focus -> CullShortcuts.build, for
    [y] none selected -> the focused photo
    [y] one selected -> the focused photo
    [y] two or more selected -> the selected photos
```

- album-grid.test.tsx: marks the focused photo with x, and another from its Cull button
- album-grid.test.tsx: culls with X the focused photo when only another is selected
- album-grid.test.tsx: culls with X every selected photo when there are several, though another has the focus. It also checks that they stay selected

Gaps
- No test presses X in an empty album. The empty album test presses P, which the same check guards.
- No test presses U in the grid. X and U come from one CullShortcuts.build call with the same photos, so the test plan asks for X alone.

## PhotoActions

### buildShortcuts

```text
buildShortcuts()
  [y] x, photo not culled -> culls it
  [y] u, photo culled -> takes the cull off
```

- photo-view.test.tsx: culls the photo with X
- photo-view.test.tsx: takes the cull off with U and from its button, and shows one that is culled

Gaps: none.

## CompareActions And CompareToolbar

### buildShortcuts, buildPhotoShortcuts And The Labels

```text
[y] Shift+X, or its button -> CompareActions.bringBackCulled()
[y] x, or its button, with a photo focused -> CompareActions.toggleCull(photoId)
[y] x, or its button, with every photo culled -> nothing
```

- compare-view.test.tsx: culls a photo with X, and with the toolbar button
- compare-view.test.tsx: takes the cull off the group's photos alone with Shift+X, and with its button
- compare-view.test.tsx: has no photo to cull once all of them are

Gaps
- No test checks that C and Shift+C do nothing. Neither key is left in any view's shortcuts.
