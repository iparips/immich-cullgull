---
created: 2026-12-28
updated: 2026-12-28
---

# The Menu

## Table Of Contents

1. [What It Holds](#what-it-holds)
2. [The Ticked Albums](#the-ticked-albums)
3. [What Stands In For The Ticked Albums](#what-stands-in-for-the-ticked-albums)
4. [The Albums To Add To](#the-albums-to-add-to)
5. [Keys And Focus](#keys-and-focus)
6. [Layout](#layout)

## What It Holds

From the top, with "2 photos" standing for the photos it was opened for:

1. The heading "Albums of 2 photos", which is also the dialog's name. It replaces "Add 2 photos".
2. "In these albums": the ticked albums, or a line in their place.
3. "Add to an album": the search bar, the albums to add to, and "New album", all as today.
4. The session's message, once this menu has ticked or unticked something. The console shows it too, but a menu opened over the console would hide it.

"New album" swaps parts 2 and 3 for the form, as it swaps the list today.

## The Ticked Albums

AlbumTicks (new) works them out from the session, the open album, the photos and what this menu has taken out.

- Listed: every album holding any of the photos, and every album unticked in this menu. The open album is first, and the rest run from Z to A. The timeline is never listed.
- The open album's photos come from the grid's state, and the others' from otherAlbums (SessionContents). So the open album works before the other albums are read.
- Label: the name, with "3 of 5" after a comma when the album holds only some.
- Unticking sends only the photos the album holds, so those never in it are not reported as having left.
- Ticking again sends every photo this menu took out of the album, less those back in it. This also covers an album unticked twice because Immich first refused some.

| Row     | When                                                                        | Shown as                                                |
|---------|-----------------------------------------------------------------------------|---------------------------------------------------------|
| Free    | None of the below                                                           | A tick box that acts                                    |
| Waiting | A change to this album is under way                                         | Dimmed, and a press is ignored                          |
| Waiting | It is the open album, and photos are moving or marks are being saved        | Dimmed, and a press is ignored                          |
| Waiting | The albums the user may add to are still being read                         | Dimmed, and a press is ignored                          |
| Waiting | It is unticked and this menu took nothing out, as when all had already left | Dimmed, and a press is ignored                          |
| Locked  | The user may only view it, as it is not among the albums to add to          | Disabled, with the title "You may only view this album" |

A waiting row uses aria-disabled, not disabled, so that it keeps the keyboard's focus. In Immich, an album's owner and editors may both add and remove, so GET /api/addable-albums already says which albums are locked. When that list cannot be read, no row is locked, and Immich itself refuses.

## What Stands In For The Ticked Albums

| State of the other albums | Line under the ticked albums                           |
|---------------------------|--------------------------------------------------------|
| Being read                | "Reading the other albums"                             |
| Could not be read         | "The other albums could not be read. Reload the page." |
| Read, and no row to show  | "In no album"                                          |

SessionContents.hasOtherAlbumsFailed (new) tells the first two apart. In both, every album but the open one is offered to add to, since the page cannot tell which hold the photos.

## The Albums To Add To

An album is left out when it is the open one, or when it holds all the photos, counting those this menu took out of it. So an album unticked here joins them only when the menu next opens, while one that held some photos stays where it was. AlbumMenuList.build picks the top album from those left, so the last album gives way to the one updated last, as it does today when it is open. An album with a change under way is dimmed here too, and a press on it is ignored.

## Keys And Focus

- useModal focuses the search bar after opening the dialog. Without this, the browser would focus the first tick box, and Space would take the photos out of the open album.
- Space ticks and unticks, and Tab moves between rows. Escape and a press outside close the menu, as today.
- Z does nothing until the menu closes, since useModal keeps every key from the page.
- Closing the menu cancels nothing. A request under way still finishes and reports in the console.

## Layout

- The menu stays 280 pixels wide, and grows from 420 to 560 pixels high. It is still never taller than the window less 16 pixels.
- The ticked albums take up to 40% of its height, then scroll by themselves. The albums to add to take the rest, and at least 80 pixels.
- In a window too low for both, the whole content of the menu scrolls.
- Names of ticked albums wrap, with overflow-wrap: anywhere.
- The rules for .album-menu input and .album-menu label are for text fields. They must no longer match the tick boxes.
