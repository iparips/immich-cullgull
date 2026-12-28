---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every scenario of the test plan has a test, after the review's fixes. In the final tree, the tests run every function of the changed files, and 598 of their 605 branches.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A heading with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Tool["CropView, CropActions, CropDraft [Culling Page, new]<br/>Responsibility: frame and tilt one photo"]
    Session["SessionCropper, CropSwapper [Culling Page, new]<br/>Responsibility: save or undo, and show what came of it"]
    Address["ReplacedPhotos, useReplacedAddress [Culling Page, new]<br/>Responsibility: lead from a replaced photo to its successor"]
    Frame["CropFrame, CropShape, PhotoTurn [Cropping, new]<br/>Responsibility: the maths shared by page and server"]
    Service["CropService [Page Server, new]<br/>Responsibility: choose an edit or a new photo"]
    Editor["PhotoEditor, RedrawWaiter [Page Server, new]<br/>Responsibility: store an edit, and wait for the picture"]
    Replacer["PhotoReplacer and its parts [Page Server, new]<br/>Responsibility: put a new photo in the original's place"]
    Leveller["LevelledFile, PhotoLeveller, DetailsXmp [Levelling, new]<br/>Responsibility: make the levelled file"]
    Immich["AssetReader, EditRepository, AssetUploader [Immich Client, new]<br/>Responsibility: call Immich"]

    Tool --> Session
    Tool --> Frame
    Session --> Address
    Session --> Service
    Service --> Frame
    Service --> Editor
    Service --> Replacer
    Editor --> Immich
    Replacer --> Leveller
    Replacer --> Immich
    Leveller --> Frame
```

Arrows: uses-relationship (client to supplier).

## The Frame And The Levelled File

```text
CropFrame.fitInside:  [y] inside  [y] too large  [y] over an edge  [y] tilted, at each corner
CropFrame.toArea:     [y] fractions  [y] rounding past the edge
CropShape.find:       [y] listed  [y] square  [y] not listed
PhotoTurn:            [y] turn  [y] flip  [y] flip after a turn  [y] back again for all eight
PhotoReplacement:     [y] edited  [y] another photo  [y] there already  [y] not in the album
```

- crop-frame.test.ts, crop-shape.test.ts, photo-turn.test.ts, photo-replacement.test.ts, photo-group.test.ts

```text
PhotoLeveller.level: [y] each tilt  [y] flip and turn  [y] half size  [y] lying file  [y] profile  [y] clear
DetailsXmp.build:    [y] all details  [y] none  [y] escaping  [y] time zone or not
CroppedName, TiltedCanvas, LevelledFile: [y] every branch
```

## Immich Services

```text
ImageReader.readWholePicture: [y] original  [y] preview  [y] unedited  [y] ETags differ, match or are missing
EditRepository.replace:       [y] put  [y] delete all  [y] refused  [y] 403 for each  [y] other errors
AssetUploader.upload:         [y] created  [y] duplicate  [y] 403
AssetReader.read:             [y] on its side  [y] no size  [y] not ready  [y] live  [y] uncroppable
  [n] an answer without originalMimeType
ArchiveRepository, AlbumReader.listAddableOf, ImmichRequestSender: [y] every branch
```

Gaps: without originalMimeType a GIF would reach Immich, which refuses to edit one itself.

## Saving, Undoing And The Routes

```text
RedrawWaiter.run:          [y] new size  [y] later updatedAt  [y] time up  [y] refused
  [y] a read fails and is tried again  [y] no read succeeds
PhotoEditor:               [y] crop alone  [y] crop and turn  [y] whole photo  [y] not redrawn
CropService:               [y] edit  [y] tilted  [y] live  [y] each undo
PhotoReplacer.save:        [y] each step failing  [y] discarding fails  [y] unknown outcome  [y] half saved
PhotoReplacer.undo:        [y] done  [y] trash off  [y] not reinstated  [y] album gone  [y] not trashed
  [n] the last read of the original fails
OriginalRetirer, DetailsCopier, NewPhotoRepository, LevelledPhotoMaker: [y] every branch
```

Gaps: the last read is Build-4 in [the review](4-review.md), rejected there.

```text
CropRoutes, CropBodies: [y] each route  [y] each refusal of a body or an ID
CropLogger.log:         [y] saved  [y] not redrawn  [y] half saved  [y] undone  [y] a read, not logged
PageApi:                [y] three requests  [y] address of an edited, an unedited and a whole photo
```

Gaps: src/main.ts is outside coverage. crop-service-factory.test.ts covers the wiring it calls.

## The Session And The Tool

```text
SessionCropper.save: [y] edit  [y] new photo  [y] timeline  [y] view-only album  [y] refused  [y] busy
SessionCropper.undo: [y] edit  [y] new photo  [y] photo not shown  [y] refused  [y] second try
ReplacedPhotos, useReplacedAddress, AlbumAddress.replacePhotos: [y] every branch
usePhotoSelection:   [y] a selected photo that a crop and its undo replaced
```

```text
CropDraft, CropPlacement, CropActions: [y] every branch
CropView: [y] opening  [y] failed  [y] shapes  [y] slider  [y] warnings  [y] drag and zoom  [y] saving
useCropStart: [n] an answer that comes after the tool has closed
```

Gaps:

- happy-dom does no layout, and the tests mock react-easy-crop. The builder checked dragging in Chrome, and it is an acceptance criterion.
- The other uncovered branches are guards that nothing reaches, in DetailsXmp and useFrameSize, and three in code this change did not add.
