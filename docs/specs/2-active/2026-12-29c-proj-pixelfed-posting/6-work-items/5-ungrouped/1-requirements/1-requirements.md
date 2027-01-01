---
created: 2026-12-31
updated: 2027-01-01
---

# Requirements: Ungrouped

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. Drafted before the features were split, and to be reviewed when its turn comes.

Until [Settings](../../4-settings/index.md) is built, the tag pattern is always cullgull/{year}-{month}/{title}.

## In Scope

A page of its own for turning loose photos into groups. Hundreds of photos may be added to the album at once, so it works as the culling grid does:

- It shows every photo of the album that is in no group, in a dense grid under a heading per month, with "Thumbnail size". Videos are left out, as under [Videos](../../2-groups-and-captions/1-requirements/1-requirements.md#videos).
- Click selects a photo, Shift and click selects every photo between, and Escape clears the selection.
- G, the "Group" button, or "New group" in the right-click menu makes a group of the selected photos. The menu can also add them to a group not yet published. A queued one then has to be approved again.
- Enter or a double-click shows a photo large, and the arrow keys go to the next one.
- A photo given the tag of a published post later is here too. Grouping it takes the old tag off, so that it is not in two groups.
- "Show published", off at first, adds the photos already published to the grid, each marked with the date it last went out. Grouping one gives it the new group's tag and leaves the old one, so its earlier post stays as it is in the History.
- Grouped photos leave the grid, which keeps its place. "Undo" takes the tag off again.

The album should hold only photos meant for posting, since every other one stays here.

[Shared grid](../../8-shared-grid/index.md) first moves the culling grid to where posting can use it.

What depends on a group being published, "Show published" included, is built by [Publishing](../../3-publishing/index.md), which merges after this.

### Taking a Photo Out of a Group

- On the page of a group not yet published, click selects a photo, and Shift and click every photo between.
- U or "Take out of the group" takes the selected photos out, as U does in a group when culling. While the user is typing in a text field, U is only a letter.
- That group's tag comes off in Immich, and they are back under Ungrouped. A photo published before keeps its older tag, and is back under "Show published".
- A queued group then has to be approved again.

### Naming a Group

Naming a group tags its photos in Immich. The dialog has two fields, whatever the tag pattern: Title and Slug.

- The title is plain text, such as "Night market".
- The slug is the part of the tag after the pattern's fixed start, in one field. Cullgull fills it in from the pattern: 2026-12/night-market for cullgull/{year}-{month}/{title}, or night-market for cullgull/{title}. Any year and month come from the newest photo selected.
- The slug follows the title until the user edits it. The whole tag shows under it before anything is saved.
- A slug that does not fit the pattern is refused, with an example of one that does, since its tag would not be read as a post.
- In the title's part of the slug, letters become lower case and lose their accents. Each run of spaces, slashes and punctuation becomes one hyphen, with none at the ends. Letters of other scripts stay as they are.
- A title that leaves nothing, such as "!!!", is refused until the user types a slug.
- When the tag is already in use, the dialog says so. It offers to add the photos to that group, or asks for another slug if that group was published.
- Cullgull keeps the plain title in its database. It is not sent to Pixelfed.

The posting key then also needs tag.create and tag.asset. Without them, the page says so, and photos are tagged in Immich or Lightroom.
