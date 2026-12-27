---
created: 2026-12-27
updated: 2026-12-27
---

# Page Hook Tests

## Hooks

### useCullSession

Test file: src/page/hooks/tests/use-cull-session.test.ts

```text
read the album, then the other album names
each change goes through CullState; trashing goes through PageApi.trash
```

```text
opening an album
  is null until its photos arrive, then has names once they arrive
names cannot be read
  keeps them null and says so
picking
  shows the pick at once, and has unsaved picks until it is saved
a pick is undone before it is saved
  sends one after the other
saving a pick fails
  undoes it and says so
moving on
  sends the group's photos as looked at and selects the next group
saving looked-at fails
  still moves on, and says the group will be offered again
trashing the rest of a group
  sends its unpicked photos and its keepers
  moves on and drops them from the album when all moved
trashing keeps some photos
  stays on the group, reloads the album, and gives both counts and the names kept
the server refuses
  says why and reloads the album
any change while trashing
  is ignored
trashing a selection
  sends every pick in the album as keepers
```

### useFullSizePhotos

Test file: src/page/hooks/tests/use-full-size-photos.test.ts

```text
make and open one FullSizeLoader per group;
FullSizeLoader.setShown when shown photos change; close on leaving
```

```text
group opens
  opens a loader with its photos
a photo is hidden
  passes the shown photos on to the same loader
the view closes, as it does when the group changes
  closes the loader
```

### useViewport

Test file: src/page/hooks/tests/use-viewport.test.ts

```text
wheel, drag and keys change one Viewport in a ref
once per frame, write each photo's transform and visible layer
```

```text
wheel over one photo
  gives every photo the new zoom in the same frame
several events in one frame
  writes once
drag
  moves every photo by the same distance
a press that barely moves
  is left to be a click
zoom passes what the preview can show
  switches to the half or full layer
reset
  shows every photo whole
the area changes size
  places the photos again
```

### useShortcuts

Test file: src/page/hooks/tests/use-shortcuts.test.ts

```text
on keydown, find the key with its Shift prefix and call it
```

```text
a listed key
  calls its action
Shift with a listed key
  calls the Shift action only
a key typed in a text field, or held with Cmd, Ctrl or Alt
  calls nothing
a held key's repeats
  call nothing, except for arrows and zoom
Enter or Space on a button
  is left to the button
```
