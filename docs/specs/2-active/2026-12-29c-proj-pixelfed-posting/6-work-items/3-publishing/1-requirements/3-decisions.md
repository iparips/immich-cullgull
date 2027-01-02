---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions: Publishing

No decision is open.

## D14: How long is the copy of a photo kept that goes to Pixelfed? [resolved 2027-01-02]

### Decision

Option 2. The user: "I would like copies to be kept in order to publish, and then deleted. since immich already has them".

### Problem

Cullgull makes a JPEG of each photo, within the server's size limit, and keeps it in state/posting/prepared. The page shows that copy, and publishing sends it. Scenario: ten posts of ten photos have gone out, and their hundred copies are still on the disk.

### Option 1: Kept For The History

Pros
- The History shows exactly what was sent, even after the photo was edited or deleted in Immich.

Cons
- The folder grows with every post.

### Option 2: Deleted Once Published

The History then shows the photos from Immich.

Pros
- The folder holds only what is still to be published.

Cons
- A photo deleted in Immich leaves a gap in the History. One edited since may look different there.

### Recommendation

Option 2: Immich has the photos, and the History links to the post on Pixelfed.

## Assumptions

- Nobody needs a post that is not public. The user has an account to share photos from, and deletes a post on Pixelfed if it is wrong. If test posts should stay hidden, the confirmation needs a choice of who can see each one.
- Photos over the server's limit are treated as photos given the tag later, since [a tag makes one post, ever](../../../2-requirements/1-requirements.md#groups). If they should make a second post by themselves, a tag would need more than one post.
