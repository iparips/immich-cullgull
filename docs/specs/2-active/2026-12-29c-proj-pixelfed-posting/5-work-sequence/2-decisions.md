---
created: 2027-01-01
updated: 2027-01-01
---

# Decisions: Work Sequence

## P3: In which order do the three features after the first release come? [open]

### Problem

None of the three needs another, apart from the Settings page, which the first of them makes.

Scenario: the user has published a few groups by hand, and has hundreds of photos left to post.

### Option 1: Queue, Suggested Text, Settings

Pros
- The user can prepare weeks of posts as soon as possible, which is what the project is for.

Cons
- They type the text of those first groups themselves, and the key and tag pattern stay as they are until last.

### Option 2: Suggested Text, Queue, Settings

Pros
- Writing text for many groups is the slowest part, and it gets shorter first.

Cons
- Each group still has to be published by hand, at the moment it should go out.

### Recommendation

Option 1: posting over weeks without being there is the one thing the user cannot do by hand. Settings comes last either way, since .env and the fixed tag shape already work.
