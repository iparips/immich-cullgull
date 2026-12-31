---
created: 2026-12-29
updated: 2026-12-31
---

# Acceptance Criteria: Posting to Pixelfed

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged cullgull/2026-12/test-one, taken at a known place with a camera, one of them cropped in Immich, and five photos with no tag
- An Immich key with only the six permissions the requirements list, and the tag pattern cullgull/{year}-{month}/{title}
- MISTRAL_API_KEY in .env, and "Suggest text for new groups with Mistral" ticked in Settings
- Cullgull started with `make start`, and that album chosen in Settings

Each check can be run once its sub-spec is built:

| Sub-spec             | Checks                                                                   |
|----------------------|--------------------------------------------------------------------------|
| Connecting Pixelfed  | Connecting an account                                                    |
| Settings             | Culling is unchanged by the Posts page                                   |
| Ungrouped            | Grouping photos                                                          |
| Groups and captions  | The photos look right, and give nothing away                             |
| Publishing           | Publishing a group, and a lost answer never makes two posts              |
| Queue and schedule   | Setting up, reviewing suggested text, publishing on schedule, catching up |

### Connecting an account

```gherkin
Given no account connected
When  the user enters their server's address and approves access there
Then  the Posts page shows their username, the server and an expiry date
```

### Setting up

```gherkin
Given a Posts page that was never set up
When  the user saves the Immich key, chooses the album and connects Pixelfed
Then  the Inbox, Ungrouped, Groups, Queue and History open
And   the key is not shown again after a reload
```

### Grouping photos

```gherkin
Given five photos under Ungrouped
When  the user selects three, presses G and types the title Night Market
Then  the three leave the grid, and carry a tag ending in night-market in Immich
```

### Reviewing suggested text

```gherkin
Given the group just made
When  the user opens it from the Inbox, and corrects one alt text
Then  the caption, hashtags and every alt text were there to review
And   "Approve for publication" and "Publish now" are both on
```

### Publishing a group

```gherkin
Given a caption with a hashtag, and alt text on the first photo
When  the user presses "Publish now" and confirms
Then  one post on Pixelfed holds the four photos in the order taken, with that caption and alt text
And   the history links to it
```

### Publishing on schedule

```gherkin
Given two approved groups, a posting time a few minutes away, and a zone in Settings that is not the browser's
When  the user swaps their order, closes the page and waits
Then  only the group now first is on Pixelfed, and in the History
And   the other shows the next posting time, with that zone and its hours from UTC
```

### Catching up after a missed time

```gherkin
Given two approved groups, and Cullgull stopped before a posting time
When  the user starts it again after that time
Then  one group goes out at once, and the other waits for the next posting time
```

### The photos look right

```gherkin
Given the group open on the Posts page beside the same photos in Immich
When  the user compares them
Then  the colours, rotation and crop match
```

### The photos give nothing away

```gherkin
Given a picture saved from the Posts page
When  the user opens it in a metadata reader
Then  it names the camera, but no place, time or serial number
```

The copy on Pixelfed proves less, since the server makes its own.

### A lost answer never makes two posts

```gherkin
Given a second tagged group with a caption
When  the user presses "Publish now", then runs docker restart cullgull before it finishes
Then  the post shows as published, unknown or ready to publish again
And   once it is settled, which can take ten minutes, and published again if asked, Pixelfed holds exactly one copy
```

### Culling is unchanged by the Posts page

```gherkin
Given a Posts page that was never set up
When  the user opens http://cullgull.localhost
Then  it works as before
```
