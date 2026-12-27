---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

## CullShortcuts

### build

Test file: src/page/hooks/tests/cull-shortcuts.test.ts (new)

```text
x: for each photo not in culledIds, CullSession.toggleMark(id, 'culled')
u: for each photo in culledIds, CullSession.toggleMark(id, 'culled')
```

```text
three photos, the second culled
  X culls the first and third alone
  U takes the cull off the second alone
```

## GridActions

### buildShortcuts

Test file: src/page/views/grid/tests/album-grid.test.tsx

```text
photoIds = two or more selected ? the selected : [focused]
```

```text
no photo selected
  X culls the focused photo (the 'c' row of the marking test becomes 'x')
one photo selected, another focused
  X culls the focused photo alone
two photos selected, a third focused
  X culls the two selected
  leaves both selected
```

ESLint caps a file at 240 lines and this one is near it, so keep the new tests short.

## PhotoActions

### buildShortcuts

Test file: src/page/views/photo/tests/photo-view.test.tsx

```text
x and u come from CullShortcuts.build for the one photo
```

```text
photo not culled
  X culls it
photo culled
  U takes the cull off
  its button takes the cull off, and it shows as culled (from the existing C test)
```

## CompareActions

### buildShortcuts

Test file: src/page/views/side-by-side/tests/compare-view.test.tsx

```text
Shift+X: CompareActions.bringBackCulled()
```

```text
two of the group's photos culled
  Shift+X takes the cull off both (the existing Shift+C row)
```

### buildPhotoShortcuts

Test file: src/page/views/side-by-side/tests/compare-view.test.tsx

```text
x: CompareActions.toggleCull(photoId)
```

```text
a photo focused
  X culls it (the existing C row)
every photo culled
  X does nothing (the existing test)
```

## CompareToolbar

Test file: src/page/views/side-by-side/tests/compare-view.test.tsx

```text
labels: "Cull (X)" and "Bring back the culled (Shift+X)"
```

```text
the button "Cull (X)"
  culls the focused photo (the existing toolbar button row)
the button "Bring back the culled (Shift+X)"
  takes the cull off the group's culled photos (the existing button row)
```
