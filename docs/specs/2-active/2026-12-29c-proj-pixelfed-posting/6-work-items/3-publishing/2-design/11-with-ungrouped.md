---
created: 2027-01-02
updated: 2027-01-02
---

# What Joins Publishing To Ungrouped

Built last, on [Ungrouped's](../../5-ungrouped/index.md) code. The classes are in [interfaces](interfaces/8-with-ungrouped.md), the cases in [unit-tests](unit-tests/10-with-ungrouped.md).

## Table of Contents

1. [Which Photos Ungrouped Shows](#which-photos-ungrouped-shows)
2. [What Grouping Does To The Old Tag](#what-grouping-does-to-the-old-tag)
3. [What A Closed Group Refuses](#what-a-closed-group-refuses)
4. [On The Page](#on-the-page)
5. [Titles](#titles)
6. [The Fifth Migration](#the-fifth-migration)

## Which Photos Ungrouped Shows

LoosePhotoReader (Posting) sorts the photos of the album. An open group is one in the album that was not published.

| The photo                                            | Shows                                    |
|------------------------------------------------------|------------------------------------------|
| Is in an open group                                  | Not under Ungrouped                      |
| Was published, in any post                           | With "Show published" ticked, with a day |
| Has a published group's tag, and was never published | Always                                   |
| Is in no group, and was never published              | Always                                   |

- The day is that of the newest post the photo went out in.
- A published photo whose tag was taken off in Immich still counts as published, so it is not offered as a new one.
- A group that is publishing, failed or unknown is open, so its photos do not show.

## What Grouping Does To The Old Tag

GroupChanger.makeGroup and GroupChanger.addPhotos (Posting) put the new tag on first. They then take the tag of a published group, and those below it, off each photo that the group's post did not hold.

- A photo its post did hold keeps the tag, so the post stays as it is in the History.
- A photo that Immich refused the new tag keeps the old one.
- When taking the old tag off fails, the photo has both. It is in the new group all the same, as the tag of a published group counts for nothing. The page says what Immich answered, and offers no "Undo", as for any change that stopped half-way.
- "Undo" takes the new tag off, and does not put the old one back. The photo is then loose, as it was.

## What A Closed Group Refuses

A group is closed while DeliveryRepository.isLocked (Posting, new) says so: publishing, unknown or published. GroupingChecker (Posting) refuses these with 409, before Immich is asked:

| Change                          | Message                                             |
|---------------------------------|-----------------------------------------------------|
| Add to it, take out of it, undo | This post can no longer be changed here.            |
| Make a group with its tag       | This slug is taken by a closed group. Type another. |

- The tag is looked for among all posts, those with no photo in the album included. Otherwise a new group could take over a published post, and never be published.
- The check is made before Immich is asked, so a publish can begin in between. That is harmless. What goes out is what was confirmed, and a photo tagged too late counts as one not posted.

## On The Page

- The toolbar of Ungrouped gains the tick "Show published" before "Thumbnail size". It is off each time the page is opened. Unticking it drops the published photos from the selection.
- With it ticked, the published photos take their place by time among the others. Each says "Published {day}" under its picture.
- The number in the bar leaves published photos out, ticked or not.
- With no loose photo and the tick off, the toolbar stays when there are published photos, so that the tick is within reach.
- "Add to {title}" in the menu lists open groups that are not publishing or unknown.
- In the dialog, a slug of a closed group says "{Night market} was published already. Type another slug." While it is publishing or unknown, it says "{Night market} can no longer be changed. Type another slug." "Group" is disabled.
- On the page of a group that is publishing or unknown, no photo can be selected, and "Take out of the group" is disabled. U does nothing.
- The bar holds Ungrouped, Groups, History and Settings, in that order.

## Titles

The confirmation and the History name a group by its title, or by its tag without one. A row of the History, and the line under the open post's heading, show the tag beside the title, as Groups does.

## The Fifth Migration

Nothing changes in it but its place, per [the tasks](3-tasks-and-docs.md#the-migrations-number).
