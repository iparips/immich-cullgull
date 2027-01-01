---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: Publishing

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged cullgull/2026-12/test-one, taken at a known place with a camera, one of them cropped in Immich, and a second tagged group with a caption
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Publishing a group

```gherkin
Given a caption with a hashtag, and alt text on the first photo
When  the user presses "Publish now" and confirms
Then  one post on Pixelfed holds the four photos in the order the group's page shows, with that caption and alt text
And   the history links to it
```

### A lost answer never makes two posts

```gherkin
Given a second tagged group with a caption
When  the user presses "Publish now", then runs docker restart cullgull before it finishes
Then  the post shows as published, unknown or ready to publish again
And   once it is settled, which can take ten minutes, and published again if asked, Pixelfed holds exactly one copy
```

### A photo that went out before

```gherkin
Given a published group, and a new group with a caption that holds one of its photos
When  the user opens the new group
Then  that photo says when it was published, with a link that opens the earlier post
And   "Publish now" can still be pressed
```
