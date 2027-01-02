---
created: 2027-01-02
updated: 2027-01-02
---

# The Pages

## Table of Contents

1. [Addresses And The Bar](#addresses-and-the-bar)
2. [Ungrouped](#ungrouped)
3. [The Menu](#the-menu)
4. [The Dialog](#the-dialog)
5. [The Large View](#the-large-view)
6. [After A Change](#after-a-change)
7. [Groups And The Page Of A Group](#groups-and-the-page-of-a-group)

## Addresses And The Bar

#/ungrouped is Ungrouped. Any address the page does not know is still Groups, which opens first. PageBar (Posting) shows "Ungrouped 212" and then "Groups", and underlines the current one. The page of a group counts as Groups.

## Ungrouped

A toolbar stays at the top while the grid scrolls: "Group  G", the number selected, "Thumbnail size" and "Refresh". "Refresh" is not in the project's wireframe, per [D13](6-decisions.md).

| When                       | The page says                                                              |
|----------------------------|----------------------------------------------------------------------------|
| No album is chosen         | Choose the album to post from under Groups. "Groups" is a link. No toolbar |
| No photo is loose          | No photo is ungrouped. Press "Refresh" to read the album again.            |
| Nothing is selected        | "Group  G" is disabled                                                     |
| Five photos are selected   | "Group 5 photos  G", and "5 selected"                                      |
| A change or a refresh runs | "Group" and "Refresh" are disabled. The grid still scrolls and selects     |

- When no photo is loose and the album has groups, "Review 2 groups" under the words leads to Groups.
- The grid is PhotoGrid (Shared), oldest first, by month, with no labels under the pictures. LoosePhotoCell (Posting, new) wraps PhotoCell (Shared) in memo.
- GridListing.build (Shared) is memoised on the view's list, so typing in the dialog redraws no cell.
- A click toggles one photo, and Shift and a click selects up to it. Arrows, Shift and arrows, Space and Escape work as when culling.
- GridScroller (Shared) already keeps the place when photos leave. The focus goes to the photo that took the focused one's place.

## The Menu

PhotoMenu (Shared) opens where the user right-clicked, headed by the number of photos it acts on. PhotoMenuTarget (Shared) gains the photo that was clicked, for "Look closer".

1. "New group…  G" opens the dialog.
2. "Add to {title}", one for each listed group, the latest made first. The list scrolls.
3. "Look closer  Enter" opens the clicked photo.

The first two are disabled while a change runs.

## The Dialog

It is headed "Group 5 photos", with the focus in Title. useModal (Shared) keeps keys from the page behind.

| When                                    | It says                                               | Main button           |
|-----------------------------------------|-------------------------------------------------------|-----------------------|
| The slug fits                           | Tags them {cullgull/2026-12/night-market} in Immich   | Group                 |
| Nothing is typed yet                    | Nothing                                               | Group, disabled       |
| The title leaves no slug, such as "!!!" | Type a slug too: this title has no letter or number.  | Group, disabled       |
| The slug does not fit                   | A slug looks like {2026-12/lisbon-trams}.             | Group, disabled       |
| A listed group has the tag              | {Night market} has this tag already, with {3 photos}. | Add to {Night market} |
| It is working                           | The same                                              | Grouping, disabled    |
| The server refuses before tagging       | The server's message, as an alert                     | As before             |

- Slug follows Title until the user types in it. When a listed group or a post in the History has that tag, it ends in -2, or the next free number. A typed slug is never changed, and an emptied one follows Title again once Title changes. Until a title is typed, Slug has the placeholder "Generated from the title". Spaces around either are dropped when it is sent.
- A tag used before gets the title typed now, and its older title is not kept.
- A blank title is allowed with a typed slug. The group then shows its tag, as one made in Immich.
- It closes on every answer but a refusal. Photos that stayed loose stay selected, so the user can try again.
- "Cancel" and Escape close it, and the selection stays.

## The Large View

LargePhoto (Posting, new) is a layer over the whole window, with Immich's preview. The grid stays in place beneath, which is how it keeps its position, focus and selection. It therefore covers the header too, per [D13](6-decisions.md).

- It has "Back to the grid", "10 of 212", the file name, and ‹ and ›, each disabled at its end.
- The left and right arrows go to the next photo of the whole grid, and move its focus.
- Escape, Enter and "Back to the grid" close it. ? lists these keys, and no other key acts.
- When the photo cannot load, its place says "The picture did not load. Reload the page."

## After A Change

useGrouping (Posting, new) in App (Posting) runs every change, so that "Undo" outlives a move to another page. GroupingNotice (Posting, new) sits at the foot of the window, over every page.

| After                                      | It says                                                                                  | Undo                                    |
|--------------------------------------------|------------------------------------------------------------------------------------------|-----------------------------------------|
| Making                                     | {Night market}: {5 photos} grouped.                                                      | Yes                                     |
| The same, where the group has text already | The same, then: Its earlier text is back.                                                | Yes                                     |
| Adding                                     | {5 photos} added to {Night market}.                                                      | Yes                                     |
| Taking out                                 | {1 photo} taken out of {Night market}.                                                   | No                                      |
| Undo                                       | {5 photos} taken off {Night market} again.                                               | No                                      |
| A problem                                  | The server's problem, as an alert. Before it, one of the lines above when photos changed | When photos changed by making or adding |

- The buttons are "Undo  Z" and "Close". "Close" takes the notice away, and "Undo" with it. Z then does nothing.
- The number is that of changedIds, not of the photos sent.
- Z does what "Undo" does, on Ungrouped and on a group's page. It does nothing while a change runs. A group's page has it too, as every view has when culling.

## Groups And The Page Of A Group

- A row under Groups shows the title, then the tag without cullgull/ before the contents: "2026-12/night-market, 5 photos". Without a title it stays as today.
- With no group, Groups says: No group in this album yet. Make one under Ungrouped, or tag its photos like {example} and press "Refresh".
- The page of a group is headed by its title, with the tag before the contents in the line below.
- Each picture is a button that selects it, with "Select photo {n}" for screen readers. Shift and a click selects up to it.
- "Take out of the group  U" comes before "Refresh". It is disabled with nothing selected, and "1 selected" joins the line under the heading.
- "Reorder" clears the selection, and no photo can be selected until the order is saved.
- Problems and sending go by all photos of the group, selected or not.
- After the last photo is taken out, the page says: This group has no photo in the album. Its text is kept, and comes back when a photo gets its tag again. "All groups" follows, as today.
- A group left with only a video is still listed, as today.
