---
created: 2027-01-02
updated: 2027-01-02
---

# What Mistral Gets And Writes

Part of the [requirements](1-requirements.md): what is sent for a group, and what comes back.

## What Mistral Gets

- The pictures as they will be posted, with no place, date or name in the files.
- The group's title. For a group without one, the last part of its tag.
- Each photo's description from Immich, where it has one. It is read each time text is asked for, so a later change counts from the next time.
- For a caption, the alt text of its photos, the user's own included.
- For a caption, the tags that are trending on the connected Pixelfed server.
- For "Suggest another", the text Mistral wrote last, so that it can say it in other words.
- Nothing else Immich knows, such as tags, the map position or the names of recognised faces.

It uses MISTRAL_API_KEY and MISTRAL_MODEL from .env, as summarising screenshots does. README.md says what is sent, and when.

## What It Writes

- A caption whose last line is hashtags, which have nothing to do with the tags in Immich that make groups.
- Alt text guided by the photo's own description, and a caption guided by all of them.
- Text that fits the server's limits. They are checked as for typed text.
- No place, name or date that is not in the title or the descriptions. One that is may appear, so the user takes it out if it should not be public.
- Australian English, per [D20](3-decisions.md). A trending tag keeps its own language and spelling.

## Trending Tags

The user: "the app should check for trending tags that are related to the post and its proposed tags should include relevant trending tags on the supported platforms - currently pixelfed".

- Cullgull reads the trending tags of the platform the group goes to, each time Mistral writes a caption. So far that is the connected Pixelfed server.
- The hashtags include each trending tag that fits what the photos show, along with Mistral's own. One that does not fit is left out, however popular it is.
- A trending tag that names a place, a person or an event is used only when the title or a description names it too.
- With none that fits, the hashtags are Mistral's own.
- When the server gives no list, the caption is written without it. The log says why, and the group does not count as failed. When it does give one, the log lists its tags.
- Reading the list tells Pixelfed nothing about the group.
- The tags are those of the day the text was written. They stay as the user approved them, even when the group goes out weeks later. "Suggest another" uses the newest.
