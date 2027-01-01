---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: Publishing

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged cullgull/2026-12/test-one
- In the same album, four other photos tagged cullgull/2026-12/test-two
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### A group becomes one post, as its page shows it

```gherkin
Given the group test-one, with a caption holding a hashtag, and alt text on the first photo
When  the user presses "Publish now" and confirms
Then  one post on Pixelfed holds the four photos in the order of the group's page, with that caption and alt text
And   the History opens with that post, and its link leads there
```

### A restart midway never makes two posts

```gherkin
Given the group test-two, with a caption
When  the user confirms, runs docker restart cullgull as soon as the page says "Making the post", and settles what the page then asks for
Then  Pixelfed holds exactly one copy
```

Settling can mean "Check again" after ten minutes, and "Publish now" if the page then offers it. The moment is short, so the restart may also land before or after it. One copy is right in each case.

### A photo that went out before says so, and can go again

```gherkin
Given the published group test-one, and a new group with a caption that holds one of its photos
When  the user opens the new group
Then  that photo says when it was published, with a link that opens the earlier post
And   "Publish now" can be pressed
```

### Posting a published photo again

It needs an Immich key for posting that also has tag.create and tag.asset.

```gherkin
Given a published group, and two photos in no group
When  the user ticks "Show published" under Ungrouped, selects one published photo and the two others, and presses G
Then  the new group holds all three, and the published group is unchanged in the History
```
