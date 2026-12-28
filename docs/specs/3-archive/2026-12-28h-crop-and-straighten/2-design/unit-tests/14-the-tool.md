---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of The Tool

## Table of Contents

1. [CropActions](#cropactions)
2. [useShortcuts](#useshortcuts)
3. [useCropStart, useFrameSize And useTilting](#usecropstart-useframesize-and-usetilting)
4. [CropView, CropStage, CropToolbar, ShapeButtons And TiltSlider](#cropview-cropstage-croptoolbar-shapebuttons-and-tiltslider)
5. [PhotoActions And PhotoToolbar](#photoactions-and-phototoolbar)
6. [useCropping And PhotoScreen](#usecropping-and-photoscreen)

## CropActions

Test file: src/page/hooks/crop/tests/crop-actions.test.ts (new)

### findBlocker

```text
gives the session's reason first, then "Nothing has changed", then none
gives a reason while the photo is being opened
```

### save

```text
saves the frame shown, and nothing while blocked
```

### buildShortcuts

```text
arrows tilt by a tenth, and by one degree with Shift
+, = and - zoom, R resets, Enter saves, and Escape cancels
while a crop is saved
  none of them does anything
```

## useShortcuts

Test file: src/page/hooks/shortcuts/tests/use-shortcuts.test.tsx

```text
a key pressed in a range input
  acts, and is kept from the input
a key pressed in a text input
  is still left to it
```

## useCropStart, useFrameSize And useTilting

Test file: src/page/hooks/crop/tests/use-crop-tool.test.ts (new), through useCropTool. use-frame-size.test.ts and use-tilting.test.ts (new) are beside it. The frame's size uses stubResizeObserver and stubElementSize from src/testUtils/fake-layout.ts.

```text
useCropStart
  reads the photo once, and stops when the tool closes
  gives the reason when it cannot be read
useFrameSize
  gives the largest box of the shape within 90% of the area, again after a resize
useTilting
  is true for a second after the tilt changes, and not at the start
```

## CropView, CropStage, CropToolbar, ShapeButtons And TiltSlider

Test file: src/page/views/crop/tests/crop-view.test.tsx (new), with react-easy-crop mocked.

```text
shows "Opening the photo", then the photo without its crop
the photo cannot be read
  says why, and still closes
choosing a shape and an orientation
  presses their buttons, and disables the orientations for a square
dragging the slider
  tilts the photo, shows the degrees and the finer grid
tilting, and opening a live photo
  warns of what saving makes
a drag in the library
  moves the frame, and never past the photo's edge
while a crop is saved
  disables every control, and reads "Saving"
```

## PhotoActions And PhotoToolbar

Test file: src/page/views/photo/tests/photo-view.test.tsx

```text
opens the crop tool with C and from its button
a video
  has no button, and C does nothing
```

## useCropping And PhotoScreen

Test file: src/page/views/photo/tests/photo-screen.test.tsx (new)

```text
shows the tool in place of the photo, and the photo again on Escape
Escape in the tool does not go back to the grid
```
