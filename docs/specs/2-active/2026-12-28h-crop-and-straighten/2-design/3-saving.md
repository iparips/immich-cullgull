---
created: 2026-12-28
updated: 2026-12-28
---

# Saving And Undoing A Crop

CropService.save reads the photo first. It hands an untilted crop to PhotoEditor, and a tilted crop or any crop of a live photo to PhotoReplacer. All of these are new.

## Table of Contents

1. [An Untilted Crop](#an-untilted-crop)
2. [A Tilted Crop](#a-tilted-crop)
3. [What Each Failure Leaves Behind](#what-each-failure-leaves-behind)
4. [Telling That Immich Has No Full-Size Picture](#telling-that-immich-has-no-full-size-picture)
5. [The Levelled File](#the-levelled-file)
6. [Undoing An Edit](#undoing-an-edit)
7. [Undoing A New Photo](#undoing-a-new-photo)

## An Untilted Crop

1. EditRepository.read gives the edits the photo has, only when Photo.isEdited is true. A key without asset.edit.get can thus still level an unedited photo.
2. PhotoEditor.save sends the new crop first, then the turns and flips the photo had, in their order. Immich replaces every earlier edit, and wants the crop first.
3. The crop is in pixels of the whole photo before any turn, so PhotoTurn.toWhole maps the frame back.
4. A frame that covers the whole photo sends no crop. With no turn left either, EditRepository.replace deletes the edits.
5. RedrawWaiter waits for the new picture, per [4-in-the-album.md](4-in-the-album.md).

When Immich refuses step 2, nothing has changed, and its reason is shown. When step 5 runs out of time, the crop is saved, and CropOutcome.failure says that Immich has not redrawn it yet.

## A Tilted Crop

The original changes only from step 7, once the new photo has everything.

| Step | Call                             | What it does                                                                     |
|------|----------------------------------|----------------------------------------------------------------------------------|
| 1    | CropSourceReader.read            | Reads the original's details and edits                                           |
| 2    | ImageReader.readWholePicture     | Downloads the whole full-size picture, or finds there is none                    |
| 3    | LevelledPhotoMaker.make          | Mirrors, turns, tilts and crops it into a JPEG that holds the details            |
| 4    | AssetUploader.upload             | Uploads it, as a favourite if the original is one                                |
| 5    | NewPhotoRepository.waitUntilRead | Waits until Immich has read its details, and checks who owns it                  |
| 6    | DetailsCopier.copy               | Adds it to each album the user may add to, sets its pick, and marks it looked at |
| 7    | ArchiveRepository.retire         | Archives the original and takes its favourite off, in one request                |
| 8    | MarkRepository.setMark           | Takes the original's pick or cull off                                            |
| 9    | AlbumWriter.removePhotos         | Takes the original out of the albums the new photo joined, and no other          |

Step 7 comes first of the three since archiving is what hides the original from this page. Whatever fails after it, the page shows one photo and not two.

## What Each Failure Leaves Behind

| Fails at | The new photo     | The original                                    | What the page shows                              |
|----------|-------------------|-------------------------------------------------|--------------------------------------------------|
| 1 to 4   | None              | As it was                                       | The reason. The tool stays open                  |
| 5 or 6   | In Immich's trash | As it was                                       | The reason. The tool stays open                  |
| 7        | In Immich's trash | As it was                                       | The reason. The tool stays open                  |
| 8        | Complete          | Archived, but keeps its pick or cull and albums | The new photo, and what is left. Undo is offered |
| 9        | Complete          | Archived, but still in the albums not reached   | The new photo, and what is left. Undo is offered |

- With Immich's trash off, or when Immich refuses, NewPhotoRepository.discard leaves the new photo in Immich, and the message names it.
- When step 7 gets no answer, OriginalRetirer.retire reads the original again. If that is archived, the save goes on, and otherwise it fails as in the table.
- An original that cannot be read then may be archived, so the new photo stays in place.
- Each reason reaches the page as a CropRefusal, answered with 409, or as an ImmichError, answered with 502. No other error is thrown on purpose, since PageServer hides its text.
- When there is something to add to the reason, PhotoReplacer.save throws a CropRefusal with both texts. Otherwise it passes the error on as it was.
- Step 9 tries every album, even after one fails.
- When the upload's answer is lost, or the page's server is stopped half way, a new photo can stay in Immich unnoticed. The original is as it was, unless the server stopped after step 7.
- Closing the page does not stop a save, since no step after the request uses its abort signal.

## Telling That Immich Has No Full-Size Picture

Immich never says so. ImageReader.readWholePicture asks for the unedited full size, follows redirects as fetch does, and reads Response.url:

| Where the answer came from                       | Meaning                                                                        |
|--------------------------------------------------|--------------------------------------------------------------------------------|
| A path ending in /original                       | The original file, which is whole                                              |
| A query holding size=preview                     | Immich has no full-size picture, and sent its preview                          |
| The address asked for, for a photo without edits | Immich's own full-size picture, which is whole                                 |
| The address asked for, for an edited photo       | Whole, unless it is the cropped picture. Immich then sends that without saying |

In the last case ImageReader.readWholePicture asks for the edited picture too. The same ETag on both means there is only the cropped one, so it counts as having none. A missing ETag counts the same, since a wrong refusal loses less than a photo cropped twice.

The page then refuses, as D5 says, and shows [the text that names the setting](5-the-tool.md#messages). Nothing is checked before the user saves.

## The Levelled File

- PhotoLeveller uses sharp: turn by the file's own orientation, mirror, rotate by turn plus tilt, cut the frame out, and write a JPEG at quality 95 without chroma subsampling. The colour profile is kept.
- The cut is one pixel smaller on each side than the frame. Without that, up to 284 edge pixels of a 4000 by 3000 picture showed the background in trials, and with it none did.
- When the picture's size is not the one Immich gave, the frame is scaled to it.
- The details go into the file as XMP, written by DetailsXmp from what Immich shows: date, place, camera, lens, exposure, description, rating and tags. Changes made in Immich are thus kept, and every tool that reads the file sees them.
- The pick and cull tags are left out of the XMP. MarkRepository.setMark sets the pick once Immich has read the file, since reading it replaces all tags.
- A random xmpMM:InstanceID makes each file unique. Immich would otherwise answer a second identical upload with the first photo, even one in its trash.
- Immich's own copy call is not used. It adds the new photo to view-only albums, and copies a file of tags that can hold the cull, so the next "Delete the culled" would take the new photo.
- Nothing else of the original's own metadata is copied. It could link the new photo to a live photo's video.

## Undoing An Edit

PhotoEditor.undo sends the earlier edits again, or deletes them all when there were none, and waits for the redraw.

## Undoing A New Photo

The page keeps what the save changed, as ReplacedOriginal: the original's ID, albums, favourite and mark. PhotoReplacer.undo works through it, and a step that fails stops it unless the table says otherwise.

| Step | Call                              | When it fails                                                             |
|------|-----------------------------------|---------------------------------------------------------------------------|
| 1    | AssetTrasher.isTrashOn            | Refuses when the trash is off, since the new photo would be lost for good |
| 2    | AlbumWriter.addPhotos             | An album that is gone or closed is skipped and named in the message       |
| 3    | MarkRepository.setMark            | Stops. The original is still archived                                     |
| 4    | ArchiveRepository.reinstate       | Stops. The original is still archived                                     |
| 5    | AssetTrasher.trash, the new photo | Reported. The original is back, and the new photo stays                   |

A step that stops leaves the crop on the undo button. Pressing it again is safe, since every step can be repeated: Immich answers "duplicate" for a photo already in an album or already tagged.
