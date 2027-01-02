---
created: 2026-12-31
updated: 2027-01-02
---

# Requirements: Ungrouped

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. The user makes groups on the Posts page, without opening Immich.

## Motivation

Hundreds of photos may join the album at once, and a group is a tag. Today the user has to put each tag on by hand in Immich or Lightroom. The user does not plan to: "I'll be doing it in Cullgull." So this comes before the first post, per [P1](../../../2-requirements/4-decisions.md#p1-into-which-features-is-the-work-split-resolved-2027-01-01).

## In Scope

### The Ungrouped page

A page of its own, which the bar at the top leads to, with the number of photos on it. It works as the culling grid does:

- It shows every photo of the album that is in no group, in a dense grid under a heading per month, with "Thumbnail size". Videos are left out.
- It shows the album as it was last read. "Refresh" reads it again, as on Groups.
- A photo whose tag under cullgull fits no group is here too, since it is in none. That tag stays on when the photo is grouped.
- Click selects a photo, Shift and click selects every photo between, and Escape clears the selection. The arrow keys, Shift with them, and Space work too.
- G, the "Group" button, or "New group" in the right-click menu makes a group of the selected photos. The menu can also add them to a group there is.
- A right-click on a photo that is not selected acts on that photo alone.
- Enter, a double-click or "Look closer" in the menu shows one photo large: the one with the focus, or the one clicked. The arrow keys go to the next one in the grid. Escape goes back.
- Grouped photos leave the grid, which keeps its place.

The album should hold only photos meant for posting, since every other one stays here.

### Naming a Group

Naming a group tags its photos in Immich. The dialog has two fields, whatever the tag pattern: Title and Slug. Until [Settings](../../4-settings/index.md) is built, the pattern is always cullgull/{year}-{month}/{title}.

- The title is plain text, such as "Night market".
- The slug is the part of the tag after the pattern's fixed start, in one field. Cullgull fills it in from the pattern: 2026-12/night-market for cullgull/{year}-{month}/{title}, or night-market for cullgull/{title}. Any year and month come from the newest photo selected.
- The slug follows the title until the user edits it. It is then used as typed. The whole tag shows under it before anything is saved.
- A slug made from a title is never one that a group in the album or a published post has. It then ends in -2, or the next free number.
- A slug that does not fit the pattern is refused, with an example of one that does, since its tag would not be read as a post.
- In the slug made from a title, letters become lower case, and Latin ones lose their accents. Each run of spaces, slashes, punctuation and symbols becomes one hyphen, with none at the ends. Letters of other scripts stay as they are.
- A title that leaves nothing, such as "!!!", is refused until the user types a slug.
- When the user types the slug of a group in the album, the dialog says so and offers to add the photos to it. A tag with no photo in the album does not count.
- A tag that had a group before brings its caption and alt text back, per [D12](3-decisions.md). The page says so.

### Where the Title Shows

- Cullgull keeps the plain title in its database. It is not sent to Pixelfed.
- A group shows its title, with its tag beside it, in Groups, on its page and in the right-click menu. One tagged in Immich or Lightroom shows its tag without the fixed start, as today.
- A group keeps its title when its tag is renamed in Immich, as it keeps its caption. Adding photos to it does not change it.

### Undo

- "Undo", or Z, takes back the latest grouping, whether it made a group or added to one. It stays until the next change to a group, or until the page is reloaded or the message with "Undo" is closed.
- It takes the tag only off the photos that grouping put it on. A photo that had the tag already keeps it.
- "Take out of the group" has no undo. The photos are under Ungrouped, and can be added again.

### Taking a Photo Out of a Group

- On a group's page, click selects a photo, Shift and click every photo between, and Escape clears the selection.
- U or "Take out of the group" takes the selected photos out. While the user is typing in a text field, U is only a letter.
- The group's tag comes off in Immich, and so does any tag below it, such as cullgull/2026-12/lisbon-trams/night. Otherwise the photo would still be in the group.
- The photos are back under Ungrouped, unless another group has them too.
- A group with no photo left is no longer listed. Its text is kept.

### When Immich Fails

- After each change the page shows what Immich holds, whether or not the change worked.
- Immich can refuse one photo and take the others, as for a photo another person owns in a shared album. The others are grouped, and the page names those refused.
- When Immich stops answering half-way, the page says so. It shows the photos that did get the tag in their group, and offers no "Undo", since nobody can say which had the tag before.
- When the album cannot be read after the change, the page says to press "Refresh".
- The posting key also needs tag.create and tag.asset. Without them the page names the one missing when the user groups, and photos can still be tagged in Immich or Lightroom.

## Out of Scope

[Publishing](../../3-publishing/index.md) merges after this, and builds what depends on a group being published:

- "Show published", off at first, adds the photos already published to the grid, each marked with the date it last went out. Grouping one gives it the new group's tag and leaves the old one, so its earlier post stays as it is in the History.
- A photo given the tag of a published post later shows under Ungrouped too. Grouping it takes the old tag off, so that it is not in two groups.
- A published group can no longer be added to or taken from. Its slug is refused for a new group, and the dialog asks for another.
- A photo published before, once taken out of a group, keeps its older tag and is back under "Show published".

[Queue and schedule](../../6-queue-and-schedule/1-requirements/1-requirements.md#a-group-while-it-is-queued) takes a group out of the Queue when its photos change.

## References

### Task

- [The wireframe](../../../3-wireframes/1-index.md#ungrouped) - open first, for the layout and the labels
- [For Ungrouped](../../8-shared-grid/1-design/2-design.md#for-ungrouped) - open when building the grid: what shared code leaves to this page
- src/shared/immich/tag-repository.ts - open when writing tags. It knows one tag by its full name, and does not tell which photos changed
- src/posting/rules/tag-pattern.ts - open when making the slug. It is the one place that knows the shape
- src/posting/groups/found-group-writer.ts - open when choosing what to store. It decides which post a tag belongs to
- src/posting/page/views/group-pages/group-photos.tsx - open when adding the selection, which has to live beside "Reorder"

### Project

- [What the second to merge builds](../../../5-delivery-plan/1-delivery-plan.md#the-second-to-merge-joins-the-two) - open when a rule depends on publishing
