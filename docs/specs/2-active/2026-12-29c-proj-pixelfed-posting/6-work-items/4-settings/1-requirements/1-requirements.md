---
created: 2026-12-31
updated: 2026-12-31
---

# Requirements: Settings

Part of [posting to Pixelfed](../../../2-requirements/1-requirements.md), whose rules hold here too. Drafted before the features were split, and to be reviewed when its turn comes.

## In Scope

Before this feature, the Settings page holds only what earlier features put there: Mistral's tick and the posting times.

A page that holds what posting needs:

| Setting        | What changes                                                                                                                        |
|----------------|-------------------------------------------------------------------------------------------------------------------------------------|
| Immich key     | Moves from POSTING_IMMICH_API_KEY in .env to the page. It is checked, stored encrypted, and not shown again                         |
| Album          | New. The one album to post from                                                                                                     |
| Tag pattern    | New. The whole shape of a post tag, such as cullgull/{year}-{month}/{title}                                                         |
| Pixelfed       | The sign-in, moved here as it is                                                                                                    |
| Suggested text | New. Whether Mistral writes text for each new group                                                                                 |
| Schedule       | New. The days, time and time zone to post in, per [the Queue](../../6-queue-and-schedule/1-requirements/1-requirements.md#posting-times) |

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

### Setting It Up

- It opens on Settings until it is set up. Culling works the same whether it is or not.
- The user saves an Immich key made for posting in Settings. It needs album.read, asset.read, asset.view, tag.read, tag.create and tag.asset. It can tag photos, but not delete or edit them.
