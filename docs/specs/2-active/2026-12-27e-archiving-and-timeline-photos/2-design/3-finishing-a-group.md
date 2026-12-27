---
created: 2026-12-27
updated: 2026-12-27
---

# Finishing A Group

How one press archives and deletes, and how the undo takes it back. The marks are pick, cull and to-archive, the last being the tag "to-be-archived".

## What The Button Does And Says

GroupRest works out the request from the marks, and FinishLabel (new) the words. The numbers are examples.

| Picked | Culled | To archive | Label                          | Deletes           | Archives   |
|--------|--------|------------|--------------------------------|-------------------|------------|
| Yes    | Any    | None       | Delete the rest (8, 3 culled)  | All but the picks | -          |
| Yes    | Any    | Some       | Archive 1, delete the rest (7) | All others        | The marked |
| No     | Some   | None       | Delete the 2 culled            | The culled        | -          |
| No     | None   | Some       | Archive the 1 marked           | -                 | The marked |
| No     | Some   | Some       | Archive 1 and delete 2 marked  | The culled        | The marked |
| No     | None   | None       | Delete the rest                | Disabled          | Disabled   |

- With picks and marks to archive but nothing else, there is no rest. The label is then "Archive the 1 marked".
- With every photo picked, the label is "Delete the rest (0)", and the button is disabled.
- ", 3 culled" follows the number of the rest whenever some of them are culled.

MoveBlocker, today's DeleteBlocker, gives the reason beside a disabled button. It shows the first that applies:

1. "Moving photos", while an earlier press is still being answered.
2. The button's own reason. When comparing with no mark at all, that is "Pick, cull or archive a photo first".
3. "Nothing to delete or archive".
4. "Immich's trash is off", only when something is to be deleted.
5. "Saving marks", while a mark is on its way to Immich.
6. "Checking other albums", only when something is to be deleted.

## The Recheck Before Either Half

The page sends what it believes: trashIds, archiveIds and keeperIds, the last being the picks. PhotoMover.applyMarks reads the marks from Immich once, before it changes anything. It acts on a photo only where the page and Immich agree.

- With keeperIds, at least one must still be picked, or everything is refused and nothing is archived either.
- With keeperIds, a photo in trashIds goes unless it is now picked, marked to archive, or in the archive.
- Without keeperIds, a photo in trashIds goes only if it is still culled. So an empty keeperIds can never delete an unmarked photo.
- A photo in archiveIds is archived only if it is still marked to archive.
- When a photo is left to delete, Immich's trash must be on. This too is checked before archiving.

A photo that fails its check is kept, and the outcome lists it. The archive is read from Immich only when there are keepers, since the other checks need a tag that MarkRepository.readMarks finds on timeline photos alone.

"Delete the unpicked", "Delete the culled" and "Archive the marked" in the grid send the same request, so one set of rules covers every delete.

## Archiving Goes First

- Archiving is the half most likely to fail, since it alone needs the asset.update permission. Failing first, it leaves every photo where it was.
- Any failure while archiving stops the press, so nothing is deleted. That includes failing to remove the tags of photos already archived. The reverse order could delete photos and then fail to archive.

PhotoArchiver archives the photos, then removes their cull and to-archive tags. Failing between the two leaves a tag on a photo in the archive, which is harmless: archived photos are neither shown nor deleted.

## What The User Sees When Half Of It Fails

| What failed                               | Message                                                                                                                           | The group                         |
|-------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| The recheck                               | Nothing was moved: none of the picks is still picked in Immich.                                                                   | Stays, with the marks read again  |
| Archiving                                 | Nothing was moved. 3 photos still in the album: a.jpg, b.jpg, c.jpg. Immich answered 403 to PATCH /api/assets                     | Stays whole, marks and all        |
| Deleting, after archiving worked          | 1 photo archived. 2 photos still in the album: b.jpg, c.jpg. Immich answered 500 to DELETE /api/assets                            | Stays, without the archived photo |
| Removing the tags, with nothing to delete | 1 photo archived. The marks could not be removed. Immich answered 500 to GET /api/tags                                            | Finished                          |
| Removing the tags, with two to delete     | 1 photo archived. 2 photos still in the album: b.jpg, c.jpg. The marks could not be removed. Immich answered 500 to GET /api/tags | Stays, without the archived photo |

After a failed delete the button reads "Delete the rest (2)", so pressing it again finishes the job. The undo offers "Undo archive (1)" meanwhile. A second press that works replaces that undo with its own, per the assumption in [7-decisions.md](7-decisions.md).

The group is finished when no photo asked for was kept. Unmarked photos of a group without a pick were not asked for, so they do not hold it back. The group is dropped before its photos leave the album: CullState.replaceAlbum selects the next group once a group is empty, and moving on after that would skip one.

After a failure part-way, what moved is read from Immich rather than guessed. Of the photos sent to the trash, those gone from the album moved. Of those sent to the archive, those now in it moved.

That needs one correction to PhotoTrasher. Today it compares every photo asked for with the album, the spared ones included. Once an album hides archived photos, a spared archived one would be reported as trashed. It will compare only the photos it sent.

## Undo

LastMove (new) is what the last press moved: trashedIds, archivedIds, and which of the archived were culled or marked to archive. SessionPhotoMover builds it from the outcome and the marks the page showed, before the photos leave the album. A press that moves nothing keeps the undo before it.

| Mark before the press           | What the press did to it           | What undo does                |
|---------------------------------|------------------------------------|-------------------------------|
| Any mark, photo then trashed    | Nothing: Immich's trash keeps tags | Restores the photo            |
| To archive, photo then archived | Removed the tag                    | Adds the tag, then unarchives |
| Culled, archived from the grid  | Removed the tag                    | Adds the tag, then unarchives |
| Picked, archived from the grid  | Nothing, per D2                    | Unarchives the photo          |

MoveUndoer.undo (new) runs in this order, and stops at the first failure:

1. Restore the trashed photos.
2. Add the cull and to-archive tags of the archived photos.
3. Take the archived photos out of the archive.

- A photo returns to view only once its mark is back, so no mark goes missing unnoticed.
- The undo stays on offer after a failure, and pressing it again repeats every step. Each step leaves alone what is done already.
- Photos still in the archive cannot be marked here meanwhile, so repeating step 2 never overrides a newer choice.

The button reads "Undo delete (2)", "Undo archive (1)" or "Undo archive and delete (3)". It then says "2 photos restored from Immich's trash. 1 photo taken out of the archive.", or "The photos could not all be put back." with the reason.
