---
created: 2026-12-28
updated: 2026-12-28
---

# Overlapping Changes

Removals, put-backs, adds and the read of the other albums can all be under way together. Three rules keep them apart.

## The Rules

1. One change at a time for each album. SessionContents.changingAlbums (new) holds each album with a request under way, and whether photos are going in or out. Another change to that album is ignored until the answer, and its rows are dimmed. Different albums never wait for each other.
2. A change to the open album is a move of photos, as a delete is. It waits until no photos move and no marks are being saved, and sets isMoving while it runs. So the album is never read again halfway through a removal, which would bring back photos that had left.
3. Only the tick runs ahead of Immich. Cards, grid, counts and the undo button change when the answer arrives, so a refusal has nothing to take back there.

AlbumChangeBlocker (new) holds rules 1 and 2, for the menu and the session alike. UndoBlocker (new) does the same for the undo button and SessionUndoer.

## What Shows, And When

| Part        | While photos come out                       | After they came out              | After a refusal of some or all               |
|-------------|---------------------------------------------|----------------------------------|----------------------------------------------|
| Its row     | Unticked and dimmed                         | Unticked, in its place           | Ticked, with the count still in it           |
| Other rows  | Free                                        | Free                             | Free                                         |
| Cards       | Still name the album                        | Drop it                          | Drop it for those that came out              |
| Grid        | The photos stay. Marks wait if it is open   | They leave, if it is open        | The refused stay, with their marks           |
| Undo button | The step before. Waits if the album is open | "Undo removal of 3 (Z)"          | Only those that came out, or the step before |
| Message     | Cleared                                     | "3 photos taken out of "Beach"." | How many were refused, and why               |

| Part        | While photos go back                   | After they went back                        | After a refusal of some or all                      |
|-------------|----------------------------------------|---------------------------------------------|-----------------------------------------------------|
| Its row     | Ticked and dimmed                      | Ticked                                      | Ticked with a count, or unticked when it holds none |
| Cards       | Do not name the album yet              | Name it again                               | Name it for those that went back                    |
| Grid        | Without them. Marks wait if it is open | They return with their marks, if it is open | Those that went back return                         |
| Undo button | Names the removal, and waits           | The step before                             | The step before                                     |
| Message     | Cleared                                | "3 photos put back in "Beach"."             | How many were refused, and why                      |

The menu blocks the undo button and its keys while it is open. So the button's column is what shows behind it, and after it closes.

## When Immich Does Not Answer

A refusal is an answer, whether for each photo or for the whole request. A lost connection is not. Then the page cannot know what happened, so it says that the photos could not be taken out or put back, with the reason.

- Taking out: the album stays ticked. If the photos had left after all, unticking it again reports that they had already left, and the cards drop it.
- Putting back: the removal stays on the undo button, so it can be tried again. This matches a delete that cannot be undone. The requirement to drop it covers refusals alone.
- The open album is read again after every put-back, whatever the answer, so the grid shows what Immich holds.

## Particular Overlaps

- Changes made before the other albums are read: the repository keeps each one, and applies them in order to the list when it arrives. The list may be from before or after a change, and applying it gives the same result either way.
- An add to an album that has a removal on the undo button: the photos now in the album leave that removal, since there is nothing left to put back. Ticking again works the same way.
- A removal answered while a delete is being undone: today UndoHistory.dropFrom drops the move and everything after it. It now keeps removals made after it, and still drops the culls, which were already taken off.
- A photo deleted while its removal from another album is under way: the removal lands on the button above the delete. Immich v4.0.1 lets an owner add a photo that is in the trash, so both undo in turn.
- A menu closed before the answer, then opened again: the row is dimmed. It goes once the answer arrives, since this menu did not untick it.
- Several removals in a row: each press clears the message, and each answer adds to it. So answers that arrive together all show.
