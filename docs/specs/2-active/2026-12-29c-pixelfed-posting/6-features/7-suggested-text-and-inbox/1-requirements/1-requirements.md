---
created: 2026-12-31
updated: 2027-01-01
---

# Requirements: Suggested Text and the Inbox

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. Drafted before the features were split, and to be reviewed when its turn comes.

## In Scope

### Inbox

A page that lists what the user must act on before a photo in the album can be published:

- Photos with no post tag, or with a tag that starts like the pattern and does not match it
- Photos given the tag of a post already published
- Groups with suggested text to review, no caption, text over a limit, or a photo in two groups
- Groups whose publishing failed or is unknown

Loose photos are one line with their number, and "Group them" opens the Ungrouped page. Each group has a line of its own, with the reason and "Open".

### Suggested Text

Unless turned off in Settings, making a group also has Mistral write its caption with hashtags, and alt text for each photo. The text is waiting when the user opens the group to review it.

1. Mistral starts once a group is made under Ungrouped, and works in the background. A group tagged in Immich or Lightroom gets its text when it is first opened, since its photos may still be being tagged.
2. The group shows in the Inbox with "Review the suggested text".
3. On the group's page, text nobody has checked is marked. The user edits what is wrong, and it is saved while typing.
4. The user presses "Approve for publication" or "Publish now", which clears the marks. [Two ways forward](../../6-queue-and-schedule/1-requirements/1-requirements.md#two-ways-forward) says what each does.

- Text the user typed is never replaced by itself. "Suggest another" replaces the caption and any unedited alt text, and "Undo suggestion" then brings back what was there before.
- A photo added later gets alt text too, and the group has to be approved again.
- The hashtags are the last line of the caption. They have nothing to do with the Immich tags that make groups.
- The text is asked to fit the server's limits, which are checked before it can be published, as for typed text.
- Mistral builds on the descriptions the photos have in Immich. A photo's own description guides its alt text, and all of them guide the caption and hashtags.
- Mistral is told to add no place, name or date that is not in the group's title, or in those descriptions. One that is may appear in the suggestion, so the user has to take it out if it should not be public.
- If Mistral fails, the Inbox and the group say why. The user presses "Try again" or types the text.

#### What Mistral Gets

- The pictures as they will be posted, with no place, date or name in the files, and the group's title. Mistral charges for them.
- Each photo's description from Immich, where it has one.
- Nothing else Immich knows, such as tags, the map position or the names of recognised faces.
- Descriptions are read each time text is asked for. A later change in Immich does not change text already suggested, but "Suggest another" uses it.
- A tick in Settings, "Suggest text for new groups with Mistral", decides how text is suggested. It starts on, and says beside it that each new group's photos and descriptions are sent.
  - On: every new group gets its text without being asked. Its page offers only "Suggest another".
  - Off: a new group starts empty, and nothing is sent. "Suggest with Mistral" on its page asks for that group's text.
- It uses the MISTRAL_API_KEY and MISTRAL_MODEL that summarising screenshots uses, from .env. Without a key, the tick and the button are off and say so.
- README.md has to say what is sent, and when.
