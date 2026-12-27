---
created: 2026-12-27
updated: 2026-12-27
---

# Decisions: Grouping And Picks

Sizes here are illustrative.

## D2: What makes photos similar enough to group? [resolved 2026-12-27]

### Decision

By hand, plus an automatic option based on option 1. The user: they will group photos themselves, but also want one action that groups all the unculled photos in an album by time and selects the first group.

### Problem

The page has to decide which photos to offer side by side. Similar photos are often taken within 10 seconds of each other, and most groups they form are small.

Scenario: the user takes three shots of a birthday cake in five seconds, then a fourth from the same spot two minutes later.

### Option 1: Taken Close Together In Time

Photos within a set gap of the previous one form a group, 10 seconds to start with. The user can change the gap. They see the first three cake shots grouped and the fourth on its own.

Pros
- Quick and predictable, with no extra processing.

Cons
- Misses look-alikes taken minutes apart, and can group different scenes shot quickly.

### Option 2: Looking Alike

Photos are compared by appearance. The user sees all four cake shots in one group.

Pros
- Matches what "similar" means to the eye.

Cons
- Immich's API may not offer this for a whole album, which would mean building the comparison.
- Needs tuning before the groups are trustworthy.

### Recommendation

Option 1, and the user can also choose any 2 to 4 photos in the grid to compare. That covers the fourth cake shot.

## D3: Is a pick stored as a tag or a star rating? [resolved 2026-12-27]

### Decision

Option 1. The user: start with flags only.

### Problem

The mark must be separate from favourites and stay in Immich. Star ratings look free, but photos may already have one.

Scenario: the user opens an album where some photos were rated years ago, and has picked nothing yet.

### Option 1: A Tag Named "pick"

The album opens with no picks. Each pick adds the tag, which is also visible in Immich.

Pros
- Starts clean, and leaves existing ratings alone.

Cons
- One mark only, with no better or worse among the keepers.

### Option 2: Star Ratings

Photos at or above a chosen number of stars count as picks. The album opens with the old rated photos already counted.

Pros
- Allows several levels of keeper.

Cons
- Old ratings mix with new picks, so photos can be kept by accident.

### Recommendation

Option 1: the choice being made is keep or delete, and it starts clean.
