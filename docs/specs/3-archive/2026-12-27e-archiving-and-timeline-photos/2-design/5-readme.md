---
created: 2026-12-27
updated: 2026-12-27
---

# README Text

The replacement text for README.md. Each block names the section it goes in. Sections and lines not named stay as they are.

## Table of Contents

1. [What It Does](#what-it-does)
2. [Keyboard Shortcuts](#keyboard-shortcuts)
3. [Culls](#culls)
4. [Archiving](#archiving)
5. [The Timeline](#the-timeline)
6. [Deleting And Restoring](#deleting-and-restoring)

## What It Does

In place of the bullets on marking, and on moving photos to the trash:

> - Marks each photo as a keeper, to be deleted, or to be archived. Immich favourites show a star and start out as keepers.
> - Finishes a group with one button: it keeps the picks, archives the photos marked for that, and moves the rest to Immich's trash. One undo takes it back. The other albums a photo is in show first.

## Keyboard Shortcuts

The rows for Shift+A and Shift+D:

> | Shift+A      | -                                                  | Mark to archive, or undo it    | Mark to archive, or undo it   |
> | Shift+D      | -                                                  | -                              | Finish the group              |

## Culls

In place of the section's first paragraph:

> Cull marks a photo for deletion, as the tag "to-be-deleted" in Immich. Nothing is deleted until you finish its group, or press "Delete the culled" in the album grid.
>
> Earlier versions named this tag "cull". If you used one, rename the tag before you cull anything here: in Immich, open Tags, choose "cull", press "Edit tag" and name it "to-be-deleted". If the sidebar has no Tags, switch on Tags and its Sidebar option under Account Settings, Features. Until then, photos you culled earlier show no mark, and "Delete the culled" leaves them alone.

## Archiving

In place of the whole section:

> Archive marks a photo to be archived, as the tag "to-be-archived" in Immich. The button is on each photo when you view or compare it. Nothing is archived until you finish the photo's group, or press "Archive the marked" in the album grid.
>
> - A photo has one mark at most: picked, culled or to be archived.
> - In the grid you can also select photos and press "Archive the selected", whatever their marks. An archived photo keeps its pick, but loses a cull or a mark to archive.
> - Archived photos stay in their albums in Immich, but this page never shows or deletes them. So an album can show fewer photos here than its count in the list.
> - To get a photo back later, open Archive in Immich, select the photo and unarchive it.

A new section after it, with its entry in the table of contents:

> ## Finishing A Group
>
> One button finishes the photos you are comparing, and says what it will do.
>
> - With a pick, it keeps the picks, archives the photos marked for that, and deletes the rest.
> - Without a pick, it deletes only the culled and archives only the marked. Photos with no mark stay.
> - It archives first. If that fails, nothing is deleted.
>
> A message naming 403 means the API key lacks asset.update.

## The Timeline

In place of the end of the section's first paragraph, from "Archived photos are left out":

> Archived photos are left out.

## Deleting And Restoring

In place of the bullets on "Delete the rest", "Delete the unpicked" and "Undo delete":

> - "Delete the rest" takes a group's culled photos too, and the button says how many. Ungrouped photos are left alone.
> - "Delete the unpicked" in the album grid takes every photo that is not picked or marked to archive, those you have not looked at included. To check them first, use "Show unpicked".
> - One undo button takes back the last delete, archive or both, whichever button made it. The photos return with their marks. It goes when you reload the page or open another album.
