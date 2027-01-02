---
created: 2027-01-02
updated: 2027-01-02
---

# Editing Published Posts

Classification - Triage

## Status

| Stage        | Status      |
|--------------|-------------|
| Discovery    | In progress |
| Requirements | Not started |
| Design       | Not started |
| Build        | Not started |

## What

- Edit the caption and the alt text of a published post from the History, and have Cullgull send the change to Pixelfed.
- The History then shows the text as it is on Pixelfed.
- Possible later: changing the order of an album's photos, or removing one.
- Not possible: adding or replacing a photo, which Pixelfed's update does not do.

## Audience

- Anyone who posts to Pixelfed from Cullgull
- Asked for by the owner of this repo

## Impact

- A mistake in a caption or an alt text can be put right where the post was written.
- The History stays true. It shows the text as it was sent, so an edit made on Pixelfed is missing from it.
- Followers can read the earlier captions, since Pixelfed keeps them in the post's public edit history.

## Effort

- Smaller than Publishing. It needs no new account access, but it adds calls to Pixelfed, saved text and editing in the History.

## Implementation Details

### What Pixelfed Allows

Read on 2027-01-02 in the dev branch of [Pixelfed's source](https://github.com/pixelfed/pixelfed), and not tried on a server. An older server may differ.

| Change                         | Call                                                      |
|--------------------------------|-----------------------------------------------------------|
| Caption                        | PUT /api/v1/statuses/{id}                                 |
| Alt text of one photo          | PUT /api/v1/media/{id}                                    |
| Order of an album              | PUT /api/v1/statuses/{id}, with media_ids                 |
| Removing a photo from an album | The same, without its ID. Pixelfed then deletes the photo |

- A post takes a limited number of edits. The message says 10, but the count looks as if it allows 9. Changes to alt text do not count.
- Alt text takes about 10 changes a minute.
- A changed caption goes to other servers about a minute later. Nothing was seen that sends out a change to alt text alone.

### What Cullgull Has

- Its access to Pixelfed includes write, so nobody has to connect again.
- It saves the ID of each post and of each uploaded photo, in the delivery and upload tables.
- The History shows the text saved with the attempt that made the post. An edit has to change that, or be saved beside it.
- Editing published posts is out of scope in [Photo Cross-Posting](../2026-12-29-idea-photo-cross-posting/index.md#2-out-of-scope), which this idea would change.

### Questions To Settle

- What to do when the post was also edited on Pixelfed since it was sent.
- What to show when some of the changes went through and others did not.
- Whether an edit is refused when another account is connected than the one that posted.

### Related Specs

- [Publishing](../../2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing/index.md) - sends the posts, and holds the History
