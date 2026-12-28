---
created: 2026-12-27
updated: 2026-12-28
---

# Addresses

How the address decides what shows. [8-leaving-a-view.md](8-leaving-a-view.md) covers an address that leads nowhere.

## What Each Address Looks Like

| View                       | Address                         | Kept outside the address                       |
|----------------------------|---------------------------------|------------------------------------------------|
| List of albums             | /                               | -                                              |
| An album's grid            | /album/ALBUM                    | -                                              |
| One photo                  | /album/ALBUM/photo/PHOTO        | -                                              |
| A group                    | /album/ALBUM/compare/GROUP      | -                                              |
| Selected photos, compared  | /album/ALBUM/compare            | The photos' IDs, with the browser's step       |
| Weekly picks               | /album/ALBUM/weekly-picks       | The screenshots, in memory until the view goes |

- ALBUM and PHOTO are Immich IDs. GROUP is the ID in [4-groups.md](4-groups.md).
- The timeline has the address /album/timeline, from TIMELINE_ID.
- An ID holds only letters, digits, hyphens and underscores. The album's ID goes into a request path, so a crafted address must not reach another one.

### The Filters

They end every address inside an album, as in `?show=starred-or-picked&year=2021&orientation=portrait&month=on`. Each is left out when it is not set.

| Parameter   | Values                                                    | Left out for               |
|-------------|-----------------------------------------------------------|----------------------------|
| show        | unpicked, culled, picked, starred, starred-or-picked      | All marks                  |
| year        | Four digits                                               | All years                  |
| orientation | landscape, portrait                                       | All orientations           |
| month       | on, off                                                   | How that album starts      |

- The timeline starts with "Group by month" on, so only `month=off` is ever written there. An album starts with it off, so only `month=on` is.
- Any other value counts as not set, and any other parameter is dropped.

AlbumAddress (new) reads and writes addresses. It is a value, and null stands for the list of albums. It holds the filters as a GridArrangement, which GridSearch (new) turns to and from the parameters. Each of its move methods keeps the album and the arrangement, so no caller has to carry them.

## The Address Is The One Source

usePageAddress (new) runs once, in App. It holds the current address and gives three ways to change it:

- push adds a step. Every button and key that changes the address uses it, per D7.
- pushFrom does the same, but only while the step it names still shows. A delete that ends late uses it, so that it cannot close a view opened since.
- replace changes the current step. It serves an address that leads nowhere, and taking a photo out of a comparison.

It listens for popstate, which the browser sends on back and forward, and reads the address again. When the path is not one AlbumAddress would write, it replaces it with the one it would. So /album/ALBUM/compare with no photos becomes the grid's address, and an unknown path becomes the list of albums.

The browser would also restore its own scroll position on going back. usePageAddress sets history.scrollRestoration to manual, since the grid finds its own place.

### Moving Does Not Read The Album Again

App renders AlbumView with the album's ID as its key. While that ID stays, AlbumView and the session in useCullSession stay too. So groups, unsaved picks and what undo can take back survive every move inside an album, and only the views under it are swapped.

"Choose another album" stays a plain link to /, which loads the page afresh as it does today. Going back to the list with the browser closes the session without a load, as [4-groups.md](4-groups.md) describes.

### The Album's Name

An address holds no name. App remembers the album last chosen in the list, and passes on its name when the address holds the same ID. The timeline's name is fixed. For any other album, useAlbumName (new) reads the list of albums once when AlbumView opens, beside the album itself. Until the name is known, or if the list cannot be read, the heading and the album menu say "Album".

An album missing from that list is gone. The hook then replaces the address with the list of albums, and says why. It ignores an answer that arrives after AlbumView has closed, which would otherwise move the user off another view.

## Limits Of The Browser

Measured on 2026-12-27 in Chromium's headless shell:

- A tab keeps 50 steps. Past that the oldest is dropped, so going back cannot retrace more than 49.
- The IDs kept with a comparison's step survive a reload, and going back and forward.
- After 200 steps within about 10 seconds, pushState does nothing for a while, and throws no error. With a step every 30 ms, as when an arrow key is held down, steps 201 to 319 of 400 were dropped.

### When A Step Is Dropped

The view must not freeze, so usePageAddress shows the new address whether or not the browser took the step. While the browser's path differs from the address on show, the hook pushes that address again every second until it is taken. A reload soon after a long key press then opens the right photo. Going back skips the photos whose steps were dropped.

The built page did this on 2026-12-28 in Chromium, with a step every 25 ms through 300 photos. The view reached photo 300 while the address stopped at 200, and the address caught up 3 seconds after the last step.
