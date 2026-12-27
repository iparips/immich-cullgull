---
created: 2026-12-28
updated: 2026-12-28
---

# Changed Files

## Changes To Existing Code

- GridActions.buildShortcuts: spread CullShortcuts.build in place of the c entry. It gets the selected photos when there are two or more, else the focused one.
- PhotoActions.buildShortcuts: spread CullShortcuts.build for its one photo in place of the c entry. PhotoActions.toggleCull stays, since the button calls it.
- CompareActions.buildShortcuts: 'Shift+C' becomes 'Shift+X'.
- CompareActions.buildPhotoShortcuts: c becomes x. It keeps CompareActions.toggleCull, since a photo that shows there is never culled, and u keeps its own meaning.
- CompareToolbar: the labels become "Cull (X)" and "Bring back the culled (Shift+X)".

## README Text

In the shortcut table, the C, Shift+C and U rows become these:

| Key     | In the album grid                                | One photo         | Side by side                  |
|---------|--------------------------------------------------|-------------------|-------------------------------|
| X       | Cull the photo, or all when several are selected | Cull              | Cull                          |
| Shift+X | -                                                | -                 | Bring back the culled         |
| U       | Take the cull off, from one or all selected      | Take the cull off | Take out of the group or view |

In the Culls section, this bullet joins after "Culling a picked photo unpicks it":

- In the grid, select several photos and press X to cull them all, or U to take their culls off. X never takes a cull off.
