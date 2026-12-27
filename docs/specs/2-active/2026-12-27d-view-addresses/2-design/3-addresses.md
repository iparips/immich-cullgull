---
created: 2026-12-27
updated: 2026-12-27
---

# Addresses

How the address decides what shows, and what happens when it leads nowhere.

## Table of Contents

1. [What Each Address Looks Like](#what-each-address-looks-like)
2. [The Address Is The One Source](#the-address-is-the-one-source)
3. [What The Address Shows](#what-the-address-shows)
4. [What Stays Outside The Address](#what-stays-outside-the-address)
5. [Limits Of The Browser](#limits-of-the-browser)

## What Each Address Looks Like

| View                       | Address                         | Kept with the step, not in the address |
|----------------------------|---------------------------------|----------------------------------------|
| List of albums             | /                               | -                                      |
| An album's grid            | /album/ALBUM                    | -                                      |
| One photo                  | /album/ALBUM/photo/PHOTO        | -                                      |
| A group                    | /album/ALBUM/group/GROUP        | -                                      |
| Selected photos, compared  | /album/ALBUM/compare            | The photos' IDs                        |

- ALBUM and PHOTO are Immich IDs. GROUP is the ID in [4-groups.md](4-groups.md).
- "Photos not in an album" has the address /album/no-album, from NO_ALBUM_ID. AlbumScreen compares the address's album ID with it to set canDeleteUnpicked.
- The grid's filter ends every address inside an album, as in `?show=unpicked&year=2021`. The year follows option 1 of D9 in [6-decisions.md](6-decisions.md).
- An ID holds only letters, digits, hyphens and underscores. The album's ID goes into a request path, so a crafted address must not reach another one.

AlbumAddress (new) reads and writes these. It is a value, and null stands for the list of albums. Each of its move methods keeps the album and the filter, so no caller has to carry them.

## The Address Is The One Source

usePageAddress (new) runs once, in App. It holds the current address and gives two ways to change it:

- push adds a step. Every button and key that changes the address uses it, per D7.
- replace changes the current step. It serves an address that leads nowhere, and taking a photo out of a comparison.

It listens for popstate, which the browser sends on back and forward, and reads the address again. When the path is not one AlbumAddress would write, it replaces it with the one it would. So /album/ALBUM/compare with no photos becomes the grid's address, and an unknown path becomes the list of albums.

The browser would also restore its own scroll position on going back. usePageAddress sets history.scrollRestoration to manual, since the grid scrolls to the photo last viewed.

### Moving Does Not Read The Album Again

App renders AlbumView with the album's ID as its key. While that ID stays, AlbumView and the session in useCullSession stay too. So groups, unsaved picks and "Undo delete" survive every move inside an album, and only the views under it are swapped.

"Choose another album" stays a plain link to /, which loads the page afresh as it does today. Going back to the list with the browser closes the session without a load, as [4-groups.md](4-groups.md) describes.

### The Album's Name

An address holds no name. useAlbumName (new) reads the list of albums once when AlbumView opens, beside the album itself. "Photos not in an album" needs no lookup. Until the name is known, or if the list cannot be read, the heading says "Album".

An album missing from that list is gone. The hook then replaces the address with the list of albums, and says why. It ignores an answer that arrives after AlbumView has closed, which would otherwise move the user off another view.

## What The Address Shows

AddressedView.find (new) looks the address up in the album as it is now: its photo, its group, or those of its compared photos still in the album. When none is left it gives the reason, one of these:

- "That photo is no longer in this album."
- "That group is no longer here. It was finished or deleted."
- "Those photos are no longer in this album."

The gone album's text is "That album is no longer in Immich."

AlbumScreen renders nothing while there is a reason, and useMissingView (new) moves on before the browser paints:

| What went missing                               | Move                                                     |
|-------------------------------------------------|----------------------------------------------------------|
| The group that was on screen at this address    | push the group now selected, or the grid when there is none |
| Anything else                                   | replace with the grid, and show the reason               |

The first row is "Next group", "Delete the rest" and ungrouping the last photo: the group went while the user watched, so no reason is needed. The hook remembers the ID of the group on screen in a ref, and clears it in every other view. "Delete the rest" can finish after the user has left, and then nothing moves.

It runs in useLayoutEffect, and is the only place that moves on from a finished group. "Back to the grid" finishes the group and pushes the grid in the same key press, so React renders both at once and the hook sees no missing group.

A reason shows as an alert above the view, and goes at the next change of address.

### An Album That Could Not Be Read

With no photos, every photo and group would look missing, and a short failure of Immich would lose the user's place. So AlbumView shows AlbumScreen only once SessionContents.isAlbumRead (new field) is true. Until then the message shows alone, and a reload tries the same address again.

## What Stays Outside The Address

- The photo the grid starts at. useViewedId (new) remembers it, and after a group the grid starts at that group's first photo, as today.
- The selected group in the grid. useShownGroup (new) selects the group on screen, and again when isTrashing ends, because CullSession.update is ignored until then.
- The order of the photos. It stays in the session, so it survives moves, and a reload goes back to the order the album opens in.
- Which comparison is on screen, since two of them share one address. PageNavigation.step counts moves and is part of CompareView's key, and taking a photo out does not change it.

## Limits Of The Browser

Measured on 2026-12-27 in Chromium's headless shell:

- A tab keeps 50 steps. Past that the oldest is dropped, so going back cannot retrace more than 49.
- The IDs kept with a comparison's step survive a reload, and going back and forward.
- After 200 steps within about 10 seconds, pushState does nothing for a while, and throws no error. With a step every 30 ms, as when an arrow key is held down, steps 201 to 319 of 400 were dropped.

### When A Step Is Dropped

The view must not freeze, so usePageAddress.push shows the new address whether or not the browser took the step. While the browser's path differs from the address on show, the hook pushes that address again every second until it is taken. A reload soon after a long key press then opens the right photo. Going back skips the photos whose steps were dropped.
