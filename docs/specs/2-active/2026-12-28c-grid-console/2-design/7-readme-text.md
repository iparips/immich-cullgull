---
created: 2026-12-28
updated: 2026-12-28
---

# README Text

The sections not named here stay as they are. The commits that change behaviour carry their own part.

## Table of Contents

1. [What It Does](#what-it-does)
2. [Keyboard Shortcuts](#keyboard-shortcuts)
3. [The Four Kinds Of Button](#the-four-kinds-of-button)
4. [Culls And Archiving](#culls-and-archiving)
5. [Finishing A Group](#finishing-a-group)
6. [The Timeline](#the-timeline)
7. [Years And Order](#years-and-order)
8. [Deleting And Restoring](#deleting-and-restoring)
9. [Setup, Picks And Starting Again](#setup-picks-and-starting-again)

## What It Does

The bullet that starts "Finishes a group with one button" becomes:

> - Deletes a group's unpicked photos, or only the culled ones, with one button each. Closing the group takes you back to its place in the album. One undo takes a delete back. The other albums a photo is in show first.

After the bullet on years, add:

> - Shows an album under a heading for each month, if you like.

## Keyboard Shortcuts

The section opens with:

> Press ? in any view of an album to list its shortcuts.

Its table becomes the one below. The pane's labels are the words in each cell.

| Key          | In the album grid                                                      | One photo                    | Side by side                  |
|--------------|------------------------------------------------------------------------|------------------------------|-------------------------------|
| Arrows       | Move the focus                                                         | Previous or next photo       | Move the focus                |
| P            | Pick or unpick                                                         | Pick or unpick               | Pick or unpick                |
| X            | Cull the photo, or all when several are selected                       | Cull                         | Cull                          |
| U            | Take the cull off, from one or all selected                            | Take the cull off            | Take out of the group or view |
| F            | -                                                                      | Make a favourite, or undo it | Make a favourite, or undo it  |
| Shift+A      | -                                                                      | Mark to archive, or undo it  | Mark to archive, or undo it   |
| Shift+X      | -                                                                      | -                            | Bring back the culled         |
| Shift+D      | -                                                                      | -                            | Delete the unpicked           |
| Enter        | Open the selected photos, or else the selected group or the next one   | Open its group               | -                             |
| Space        | Select                                                                 | -                            | -                             |
| G            | Group the selected                                                     | -                            | -                             |
| A            | Auto group by time                                                     | -                            | -                             |
| R            | Show only the unpicked, or all                                         | -                            | -                             |
| N            | -                                                                      | -                            | Next group                    |
| +, -, 0      | -                                                                      | Zoom in, out, reset          | Zoom in, out, reset           |
| Shift+arrows | -                                                                      | Move the zoomed area         | Move the zoomed area          |
| Escape       | Clear the selection                                                    | Back to the grid             | Back to the grid              |
| ?            | Show or hide the shortcuts                                             | Show or hide the shortcuts   | Show or hide the shortcuts    |

The two paragraphs that start "With one photo selected" and "A group is a shorthand" become:

> Enter opens what is selected. One photo opens across the window, even when it is in a group, and several open side by side. They need no group, and any groups they are in stay as they are. Double-clicking a photo opens it alone.
>
> A group is a shorthand for photos to compare. With no photo selected, Enter opens the selected group, or else the next one from the photo with the focus. With no groups, it opens that photo.

## The Four Kinds Of Button

A new section after Keyboard Shortcuts. The README's Table of Contents gains it as number 5, and the entries after it move down one:

> - View filters, sorts and groups the photos in the grid. It changes no photo.
> - Plan marks photos as picked, culled or to be archived, and changes favourites. Nothing leaves the album.
> - Act deletes or archives the photos you marked, and says how many.
> - Undo takes back the last delete or archive.
>
> There are two ways to plan. Pick the keepers, then press "Delete the unpicked". Or cull the rejects, then press "Delete the culled".

## Culls And Archiving

- In Culls, the sentence that starts "Nothing is deleted until you finish its group" becomes "Nothing is deleted until you press "Delete the culled" or "Delete the unpicked"".
- In Archiving, "The button is on each photo when you view or compare it. Nothing is archived until you finish the photo's group, or press "Archive the marked" in the album grid" becomes "The button shows when you view or compare a photo. Nothing is archived until you press "Archive the marked"".

## Finishing A Group

The whole section becomes:

> Side by side, each button does one thing and says how many photos it takes.
>
> - "Delete the unpicked" keeps the picks and the photos marked to archive, and deletes the rest, culled ones included. It needs a pick, and closes the group.
> - "Delete the culled" deletes only those. The group stays open while photos are left in it.
> - "Archive the marked" archives the photos marked for that, and leaves the group open too.
>
> Closing a group takes you back to its place in the album grid. "Next group" opens the next one instead.
>
> A message naming 403 means the API key lacks asset.update.

## The Timeline

- "Delete the rest of a group, or cull photos and use "Delete the culled"" becomes "Delete the unpicked of a group, or cull photos and use "Delete the culled"".
- ""Delete the rest" stops with an error" becomes ""Delete the unpicked" stops with an error".

## Years And Order

"Choose a year above the grid" becomes "Choose a year beside the grid", and ""Group by time"" becomes ""Auto group"". Add:

> - "All", "Unpicked", "Picked" and "Culled" choose which photos show.
> - "Group by month" puts a heading above each month's photos. It changes no group.

## Deleting And Restoring

- ""Delete the rest" takes a group's culled photos too, and the button says how many. Ungrouped photos are left alone" becomes ""Delete the unpicked" side by side takes only the photos you are comparing".
- "To check them first, use "Show unpicked"" becomes "To check them first, choose "Unpicked"".
- The sentence that starts "One undo button takes back" becomes "The undo button, in the grid and side by side, takes back the last delete or archive". The later sentence "It goes when you reload the page or open another album" becomes "It has nothing to undo once you reload the page or open another album".

## Setup, Picks And Starting Again

- In Setup, "Only archiving uses asset.update" becomes "Only archiving and changing favourites use asset.update".
- In Picks, the paragraph on favourites gains at its end: "When viewing or comparing photos, F or the star makes one a favourite in Immich, or takes that off. A new favourite is picked too. One that stops being a favourite keeps its pick."
- In Starting Again, "when it groups by time" becomes "when it auto groups".
