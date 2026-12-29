---
created: 2026-12-29
updated: 2026-12-29
---

# Acceptance Criteria: Posting to Pixelfed by Hand

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged post/test-one, taken at a known place with a camera, one of them cropped in Immich
- POSTING_IMMICH_API_KEY in .env, for a key with only the four permissions the requirements list
- Sub-spec 1 built for the first and last checks, sub-spec 2 for the two on the photos, and sub-spec 3 for the rest
- Cullgull started with `make start`, and that album chosen on the Posts page

### Connecting an account

```gherkin
Given no account connected
When  the user enters their server's address and approves access there
Then  the Posts page shows their username, the server and an expiry date
```

### Publishing a group

```gherkin
Given a caption with a hashtag, and alt text on the first photo
When  the user presses "Publish" and confirms
Then  one post on Pixelfed holds the four photos in the order taken, with that caption and alt text
And   the history links to it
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
When  the user presses "Publish", then runs make restart before it finishes
Then  the post shows as published, unknown or ready to publish again
And   once it is settled, which can take ten minutes, and published again if asked, Pixelfed holds exactly one copy
```

### Culling is unchanged without the new key

```gherkin
Given POSTING_IMMICH_API_KEY taken out of .env
When  the user runs make restart
Then  http://cullgull.localhost works as before, and the Posts page does not open
```
