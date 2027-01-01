---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests: The Shared Cell, Selection And Menu

Every name is Shared's. Test files are in src/culling/page/views unless the path starts with src, and run the shared code through culling's.

## The Cell And The Selection

### PhotoCell

Test files: album-grid.test.tsx in grid/tests, and every test that finds a cell by its class, its data-photo-id or its aria attributes.

```text
li with data-photo-id, aria-current = isFocused, aria-selected = isSelected
class = cell, then classNames, joined with one space
CellImage, then children
```

```text
in a group
  has the group's classes after cell
in no group
  has the class cell alone
```

### CellImage

Test file: src/shared/photo-grid/cells/tests/cell-image.test.tsx, whose cases stay. They prove that getImageUrlFn gives both addresses.

```text
img at getImageUrlFn(photo, 'thumbnail')
imageSize is preview: a second img over it at getImageUrlFn(photo, 'preview')
```

```text
asked for thumbnails
  shows the thumbnail alone
asked for previews
  shows the thumbnail, with the preview hidden, until the preview loads
```

### usePhotoSelection

Test file: src/shared/photo-grid/selection/tests/use-photo-selection.test.ts, whose cases stay. They leave replacedPhotos out, as Ungrouped will.

```text
each chosen ID: replacedPhotos.find(id), or the ID itself without replacedPhotos
keep those still listed
```

```text
no replacedPhotos
  starts with the photos given, without those no longer listed
a selected photo replaced by its crop
  keeps the photo selected, through the crop and once undone
```

The last case is tests/cropping-a-photo.test.tsx:119. It alone fails when usePhotoSelection ignores replacedPhotos.

## The Menu

### PhotoMenu

Test files: grid/album-menu/tests/album-menu.test.tsx, and grid/tests/photo-menu.test.tsx.

```text
useModal opens the dialog and keeps every key from the page
a mouse press whose target is the dialog itself: onClose
the dialog's own close event: onClose
```

```text
opens at the pointer, and says how many photos it is for
keeps keys from the page behind it until it is gone
a press outside
  closes it, and leaves the selection and the focus as they were
a press inside its content
  stays open
```

### usePhotoMenu

Renamed only. Test files: grid/tests/photo-menu.test.tsx for the grid, and tests/menu-of-an-opened-photo.test.tsx for a photo opened from it.

```text
a right-click on a photo: keep the browser's menu away, and set the target
a right-click between photos: nothing
```

```text
on a photo's image, name or button
  opens the menu in place of the browser's
between photos
  leaves the browser's menu alone
```

### PhotoMenuTarget.build

Renamed only. Test file: src/shared/photo-grid/menu/tests/photo-menu-target.test.ts.

```text
return the selected photos when the one clicked is among them, or else that one alone
```

```text
the photo clicked is selected
  takes every selected photo
the photo clicked is not selected, and others are
  takes it alone
```
