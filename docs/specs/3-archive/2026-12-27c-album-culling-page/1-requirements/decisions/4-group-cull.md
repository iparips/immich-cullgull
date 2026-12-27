---
created: 2026-12-27
updated: 2026-12-27
---

# Decision: Trashing A Large Group

## D4: Does trashing a group include photos the user has not been shown yet? [resolved 2026-12-27]

### Decision

A form of option 1, with nothing left unseen. The user: show the whole group, and let them hide some photos, or ungroup photos that were grouped wrongly. Pressing delete the rest trashes the hidden photos too, but not the ungrouped ones.

- Hide: the photo leaves the view but stays in the group, so it is trashed with the rest.
- Ungroup: the photo leaves the group, so the group's delete does not touch it.

### Problem

The page shows up to 4 photos side by side, but a group can hold more. At a 10-second gap some do, and a few hold dozens. The user asked to trash the unpicked photos while looking at a group, and to see each photo's other albums before trashing it.

Scenario: a group holds nine shots of a birthday cake. The user has seen the first four and picked one, then presses the trash button.

### Option 1: Trash Every Unpicked Photo In The Group

Eight photos go to the trash, five of them never shown.

Pros
- The quickest way through a long burst once a good shot is found.

Cons
- A better shot, or one that is also on a digital frame, can go without the user seeing it.

### Option 2: Trash Only The Ones Already Shown

Three photos go to the trash. The page then shows the next four, with the picked photo still in the group.

Pros
- Nothing is trashed unseen, and no extra screen is needed.

Cons
- A long burst takes several presses.

### Option 3: Show A Review First When Some Are Unseen

The page shows all eight as thumbnails, with their other albums, and asks the user to confirm.

Pros
- Clears a long burst in two presses, with every photo shown at least small.

Cons
- Small differences do not show in thumbnails.

### Recommendation

Option 2: it keeps the user's rule of knowing before trashing, and most groups hold 4 photos or fewer, where all three options act the same.
