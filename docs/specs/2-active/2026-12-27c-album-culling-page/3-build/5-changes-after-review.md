---
created: 2026-12-27
updated: 2026-12-27
---

# Changes after the build review

The user asked for these changes once the build was reviewed. Where this note and an earlier file disagree, this note is right. The earlier files are left as they were, and the build review does not cover these changes.

## What No Longer Holds

| Earlier files say                                     | Now                                                                                                                 |
|-------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| Hide and Show all narrow a group, with H and Shift+H  | Both are gone. Cull replaces them, with C and Shift+C                                                               |
| "Delete the rest" counts the hidden photos it takes   | It counts the culled ones                                                                                           |
| "Reduced detail" hints to hide some photos            | It hints to cull or take out some                                                                                   |
| A pick is only the tag "pick"                         | A favourite counts as picked too, until it is unpicked                                                              |
| Grouping by time leaves out every picked photo        | It includes picked favourites not yet looked at, and leaves out culls                                               |
| Grouping by hand selects the new group                | It selects no group                                                                                                 |
| Compare needs a selected group                        | Any selected photos can be compared. Groups have a button of their own, which opens the first when none is selected |
| Every delete across the album goes through the review | The review page is gone. The grid can show only the unpicked, and delete them                                       |
| Every delete needs a keeper                           | Deleting the culled does not                                                                                        |

Picking still never changes a photo's favourite mark.

## What Is New

- Cull marks a photo for deletion, as the tag "cull" in Immich. A photo is picked or culled, never both. The server reads the marks again before trashing.
- Taking the cull off a favourite makes it picked again.
- Favourites the user unpicked are remembered in state/unpicked-favourites.txt.
- One photo can fill the window, with the arrow keys moving to the next. It says which group it is in, and opens that group. A picked photo has a pale green background there.
- Favourites show a star, and each group has one of eight colours.
- Shift and a click selects a range in the grid.
- One button acts on the selection: View opens one photo alone, and it becomes Compare for several side by side. Double-clicking a photo opens it alone. Comparing photos this way makes no group, changes none and marks nothing as looked at.
- The arrow keys keep to the unpicked photos while the grid shows only those.
- "Undo delete" restores what the last delete moved, until the page is reloaded or another album is opened.

## Risks Accepted

- The review could leave single photos out of a delete, and list only those in other albums. The grid can do neither: pick a photo to keep it, and look for "Also in" under it.
- Any number of photos can be compared, but the memory limits were measured on groups of up to 60.
- An album holding one favourite can be deleted down to it with nothing else picked.
- "Delete the unpicked" asks for no confirmation, and takes photos not yet looked at.
- A culled photo restored from the trash keeps its cull, so deleting the culled takes it again.

## Checks

- The gate passes.
- The main flows ran in a browser against a made-up Immich. Tagging, trashing and restoring have not run against the user's.
- The acceptance check on deleting the rest of a group still applies, with a culled photo in place of the hidden one.
