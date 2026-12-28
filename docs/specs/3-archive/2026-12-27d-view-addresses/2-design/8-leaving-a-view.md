---
created: 2026-12-28
updated: 2026-12-28
---

# Leaving A View

What happens when an address leads nowhere, and what the grid remembers when it shows again.

## Table of Contents

1. [What The Address Shows](#what-the-address-shows)
2. [When There Is Nothing To Show](#when-there-is-nothing-to-show)
3. [An Album That Could Not Be Read](#an-album-that-could-not-be-read)
4. [The Weekly Picks](#the-weekly-picks)
5. [Where The Grid Starts Again](#where-the-grid-starts-again)
6. [What Else Stays Outside The Address](#what-else-stays-outside-the-address)

## What The Address Shows

ViewFinder.find (new) looks the address up in the album as it is now. It finds a photo, a group, the compared photos still in the album, or the screenshots being read. When there is nothing to show it gives the reason, one of these:

- "That photo is no longer in this album."
- "That group is no longer here. It was finished or deleted."
- "Those photos are no longer in this album."
- "That list of weekly picks was not kept, so the album shows instead."

The gone album's text is "That album is no longer in Immich."

## When There Is Nothing To Show

AlbumScreen renders nothing while the view is missing, and useMissingView (new) moves on before the browser paints:

| What went missing                                   | Move                                                              |
|-----------------------------------------------------|-------------------------------------------------------------------|
| The photo on screen at this step                    | push the next photo listed, else the one before it, else the grid |
| The group on screen at this step                    | push the next group, else the grid                                |
| The compared photos on screen at this step          | push the grid                                                     |
| Anything else                                       | replace with the grid, and show the reason                        |

The first three rows need no reason, since the photos went while the user watched. The hook knows them by remembering the step of the last view that had something to show.

- The first row is archiving the open photo. The session drops the photo before it answers, so the view cannot wait to be told which comes next.
- For that row the hook remembers the photos listed around the open one. This replaces PhotoScreens.onArchived.
- The second row is deleting the unpicked of a group, deleting, archiving or ungrouping all but one of its photos, and "Next group" on the last group.
- The third row is deleting or archiving the last photos compared.
- "Next group" pushes the next group's address in the same key press that finishes the group, so React renders both at once and nothing is missing.
- "Back to the grid" likewise pushes the grid as it finishes the group.
- A delete can finish after the user has left. The photos are then not those on screen, and nothing moves.

It runs in useLayoutEffect.

### Where The Reason Shows

A reason goes at the next change of address, a filter included. It is an alert in the foot of the grid's console, above the session's message, where it moves no photo. In the list of albums it is an alert under the heading. The [wireframes](wireframes/1-index.md) show both.

## An Album That Could Not Be Read

With no photos, every photo and group would look missing, and a short failure of Immich would lose the user's place. So AlbumView shows AlbumScreen only once SessionContents.isAlbumRead (new field) is true. Until then the message shows alone under the heading, and a reload tries the same address again.

## The Weekly Picks

useSentScreenshots (new) holds the photos sent to Mistral, themselves and not their IDs, since one deleted leaves the album while its picture still shows. It drops them once the address is another view's.

So a reload, or going forward to the list, finds none and opens the grid with the reason. Nothing is sent to Mistral a second time. Going back while Mistral is still reading ends the request, as "Cancel" does.

## Where The Grid Starts Again

useGridPlace stays as it is: it holds where the grid was when a button or key last left it, and what was selected. It needs to know what showed since. useLastView (new) works that out from the views that had something to show:

| Last view         | viewedId  | comparedIds                          | Selection comes back |
|-------------------|-----------|--------------------------------------|----------------------|
| One photo         | The photo | None                                 | Yes                  |
| A group           | None      | Its photos when it opened            | No                   |
| Selected photos   | None      | Those last compared, still there     | No                   |
| Weekly picks      | None      | The screenshots sent                 | Yes                  |
| None since a load | None      | None                                 | No                   |

- These are today's rules, so "Back to the grid" does what it does now, and the browser's back button does the same.
- Leaving the grid with the browser's forward button does not measure it. The grid then starts where a button last left it.
- After a reload there is no such place. The grid starts at the photo last viewed, else at the selected group.

## What Else Stays Outside The Address

- The selected group in the grid. useShownGroup (new) selects the group on screen, and again when isMoving ends, because CullSession.update is ignored until then. GroupOpener no longer selects it.
- The order of the photos. It stays in the session, so it survives moves, and a reload goes back to the order the album opens in.
- Which comparison is on screen, since two of them share one address. PageNavigation.step counts moves and is part of CompareView's key, and taking a photo out does not change it.
