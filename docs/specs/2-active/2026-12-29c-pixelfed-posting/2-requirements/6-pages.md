---
created: 2026-12-31
updated: 2026-12-31
---

# The Pages Before Approval

Part of the [requirements](1-requirements.md): what Settings, the Inbox, Ungrouped and a group's text do.

- [2-architecture.md](../4-architecture/1-architecture.md) - the parts of the whole posting feature, and which exist
- [3-user-flows.md](../3-wireframes/1-index.md) - wireframes of each feature, step by step

## Settings

A page that holds what posting needs:

| Setting        | What changes                                                                                                |
|----------------|-------------------------------------------------------------------------------------------------------------|
| Immich key     | Moves from POSTING_IMMICH_API_KEY in .env to the page. It is checked, stored encrypted, and not shown again |
| Album          | New. The one album to post from                                                                             |
| Tag pattern    | New. The whole shape of a post tag, such as cullgull/{year}-{month}/{title}                                 |
| Pixelfed       | The sign-in, moved here as it is                                                                            |
| Suggested text | New. Whether Mistral writes text for each new group                                                         |
| Schedule       | New. The days, time and time zone to post in, per [the Queue](../6-features/6-queue-and-schedule/1-requirements/1-requirements.md#schedule)          |

- The Posts page opens without a key, so that one can be entered. POSTING_IMMICH_API_KEY in .env, which turned the page on before, is no longer read.
- Only the posting key is set here. Culling keeps its own key in .env.
- Photos tagged again under a new pattern look like new posts, and could go out twice. The page warns of this before it saves a new pattern.

### The Tag Pattern

No part of a post tag is fixed in the code. The page suggests cullgull/{year}-{month}/{title} on the first visit, and every part of it can be changed.

| Placeholder | Matches                            |
|-------------|------------------------------------|
| {title}     | Any text without a slash. Required |
| {year}      | Four digits                        |
| {month}     | Two digits, 01 to 12               |

- Everything else in the pattern is matched as typed. Each placeholder is used once at most.
- The pattern starts with fixed text and a slash, such as cullgull/. Otherwise tags that have nothing to do with posting, such as pick, would become posts.
- Each full tag that matches is one post. The year and month only keep titles apart, and are never read as the date to publish.
- A group shows the title typed on the Ungrouped page. One tagged in Immich or Lightroom shows its tag without the fixed start.

## Inbox

A page that lists what the user must act on before a photo in the album can be published:

- Photos with no post tag, or with a tag that starts like the pattern and does not match it
- Photos given the tag of a post already published
- Groups with suggested text to review, no caption, text over a limit, or a photo in two groups
- Groups whose publishing failed or is unknown

Loose photos are one line with their number, and "Group them" opens the Ungrouped page. Each group has a line of its own, with the reason and "Open".

## Ungrouped

A page of its own for turning loose photos into groups. Hundreds of photos may be added to the album at once, so it works as the culling grid does:

- It shows every photo of the album that is in no group, in a dense grid under a heading per month, with "Thumbnail size". Videos are left out, as under [Videos](#videos).
- Click selects a photo, Shift and click selects every photo between, and Escape clears the selection.
- G, the "Group" button, or "New group" in the right-click menu makes a group of the selected photos. The menu can also add them to a group not yet published. A queued one then has to be approved again.
- Enter or a double-click shows a photo large, and the arrow keys go to the next one.
- A photo given the tag of a published post later is here too. Grouping it takes the old tag off, so that it is not in two groups.
- Grouped photos leave the grid, which keeps its place. "Undo" takes the tag off again.

The album should hold only photos meant for posting, since every other one stays here.

Posting cannot import the culling grid. The parts both use, such as the grid, the selection and the menu, move to src/shared first, with nothing changed for culling.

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

## Suggested Text

Making a group also has Mistral write its caption with hashtags, and alt text for each photo. The text is waiting when the user opens the group to review it.

1. Mistral starts once a group is made under Ungrouped, and works in the background. A group tagged in Immich or Lightroom gets its text when it is first opened, since its photos may still be being tagged.
2. The group shows in the Inbox with "Review the suggested text".
3. On the group's page, text nobody has checked is marked. The user edits what is wrong, and it is saved while typing.
4. The user presses "Approve for publication" or "Publish now", which clears the marks. [Two ways forward](../6-features/6-queue-and-schedule/1-requirements/1-requirements.md#two-ways-forward) says what each does.

- Text the user typed is never replaced by itself. "Suggest another" replaces the caption and any unedited alt text, and "Undo suggestion" then brings back what was there before.
- A photo added later gets alt text too, and the group has to be approved again.
- The hashtags are the last line of the caption. They have nothing to do with the Immich tags that make groups.
- The text is asked to fit the server's limits, which are checked before it can be published, as for typed text.
- Mistral is told to add no place, name or date that is not in the group's title.
- If Mistral fails, the Inbox and the group say why. The user asks again or types the text.

### What Mistral Gets

- The pictures as they will be posted, with no place, date or name in them, and the group's title. Mistral charges for them.
- A tick in Settings, "Suggest text for new groups with Mistral", turns this on. It starts off, since photos then leave the computer without a press of a button each time. While it is off, "Suggest with Mistral" on a group's page asks for one group.
- It uses the MISTRAL_API_KEY and MISTRAL_MODEL that summarising screenshots uses, from .env. Without a key, the tick and the button are off and say so.
- README.md has to say what is sent, and when.

## Videos

Videos are left out for now. They do not show under Ungrouped, and one that has a group's tag does not stop the group: it is not sent, and the page says "1 video left out".
