---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Shapes And Swapping A Photo

## CropShape

Test file: src/cropping/tests/crop-shape.test.ts (new)

### find, getAspect and isSquare

```text
find: the first of NAMES, in either orientation, whose aspect is within 0.5% of the frame's
getAspect: width over height, turned for a portrait
```

```text
find
  finds the photo's own shape for a frame over all of it
  finds portrait 3:2 in a landscape photo
  returns null for a shape that is not listed
getAspect
  turns Original into the other orientation of the photo
isSquare
  is true for 1:1, and for Original of a square photo
```

## PhotoReplacement.applyTo

Test file: src/culling/tests/photo-replacement.test.ts (new)

```text
if the album does not hold photoId: the state
take photoId and photo.id out, put photo in with its mark, and move "looked at"
replace the ID in every group, then CullState.sortPhotos
```

```text
an edited photo, with the same id
  has its new size, in the same place, with its mark and its groups
another photo in its place
  has the mark given, and is looked at if the first was
  takes its place in its group, and the same group stays selected
  is sorted by its id among photos of the same moment
a new photo that is in the album already
  is listed once
a photo the album does not hold
  leaves the state as it is
```

## PhotoGroup.replacePhoto

Test file: src/culling/tests/photo-group.test.ts

```text
swaps the ID in place, and keeps the group's own ID and isMadeByHand
```
