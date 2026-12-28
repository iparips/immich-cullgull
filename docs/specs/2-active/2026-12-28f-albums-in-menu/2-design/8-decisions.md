---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions

No decision is open. D1 to D6 are in [the requirements' decisions](../1-requirements/decisions/1-index.md), and the design raised none of its own.

## Assumptions

- "At once" means with no question asked, and on Immich's answer, which takes well under a second. Only the tick changes before it. If the cards and the grid must change on the press, SessionAlbumRemover has to put photos back in the grid after a refusal.
- An album with a change under way ignores a second press, rather than lining it up. If quick presses must count, each album needs a queue, and the tick has to show the last press.
- A lost connection is not a refusal, so a removal that got no answer to its undo stays on the undo button. If it should go too, SessionAlbumRemover.putBack drops it in both cases.
- A removal from the open album waits for marks being saved, as a delete does. The wait is a moment, and the row is dimmed. If it is noticed, only AlbumChangeBlocker changes.
- Adding photos to an album also takes them off an earlier removal from it, since undoing that would change nothing. If the removal should stay, one call goes.
- Putting photos back does not make their album the last one added to. If it should, AlbumRemover also writes the last album.
- Immich v4.0.1 answers 403 when the key lacks albumAsset.delete, as it does for the other permissions. This was read in its source. If it answers another status, the message names the status and not the permission.
- Two albums may share a name, and a card then lists both. If one line is wanted, CardAlbums drops the repeat.
- The card's text is measured in Chrome's own font for the page. A browser that draws a name wider than its canvas measured it cuts the name with an ellipsis.
