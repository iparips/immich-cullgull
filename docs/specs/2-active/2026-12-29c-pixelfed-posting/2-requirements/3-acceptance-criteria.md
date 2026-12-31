---
created: 2026-12-29
updated: 2026-12-31
---

# Acceptance Criteria: Posting to Pixelfed

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged cullgull/2026-12/test-one, and five with no tag
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

These checks cross features, and each names the one it waits for. A feature's own checks are in its requirements folder.

### From tagged photos to a post

Waits for Publishing.

```gherkin
Given a group tagged only in Immich
When  the user types a caption, presses "Publish now" and confirms
Then  one post on Pixelfed holds the group's photos and caption
And   the history links to it
```

### From loose photos to a post, without opening Immich

Waits for Ungrouped, and Suggested text and Inbox. It needs MISTRAL_API_KEY in .env, and a posting key that also has tag.create and tag.asset.

```gherkin
Given five photos with no tag, and suggested text turned on
When  the user groups three of them, opens the group from the Inbox and publishes it
Then  one post on Pixelfed holds the three, with the text the user reviewed
```

### Every time names its zone

Waits for Queue and schedule.

```gherkin
Given a published group, a queued one, and a zone in Settings that is not the browser's
When  the user opens the Queue and the History
Then  every date and time shows in the saved zone, with its name and hours from UTC
And   the posting times in Settings name the same zone
```

### Culling is unchanged by the Posts page

Waits for Connecting Pixelfed, and is run again after each feature.

```gherkin
Given a Posts page that is set up, or was never set up
When  the user opens an album at http://cullgull.localhost, selects a range, adds it to another album from the right-click menu, and opens a photo
Then  the range is selected, the other album holds it in Immich, and the photo opens large
```
