---
created: 2026-12-31
updated: 2026-12-31
---

# Requirements Review Notes

## Project Review

2026-12-31. Verdict: not ready, with 13 findings. All are fixed, the last two once the user settled P1 and P2 in [4-decisions.md](4-decisions.md).

### Proj-1: No early feature built the way between pages [fixed]

Only Settings, built after the first release, brought the bar.

Fixed: Groups and captions brings it.

### Proj-2: The map gave Settings the album, and took it out of .env [fixed]

The album is chosen in Groups and captions, and was never in .env.

Fixed: the map says who adds the choice and who moves it.

### Proj-3: The built page shows a day without its zone [fixed]

src/posting/page/views/account-summary.tsx prints the day access expires alone, and only Settings mentioned it.

Fixed: Groups and captions corrects it. A day on its own names the zone without the hours from UTC.

### Proj-4: The time zone check contradicted its rule [fixed]

It asked for the hours from UTC on the posting times, which the rule leaves out.

Fixed: the check asks Settings for the zone's name only.

### Proj-5: The Immich key was said to be encrypted before it is [fixed]

It stays in .env until Settings is built.

Fixed: the rule says from when it holds.

### Proj-6: Whether a published group counts as another group was unclear [fixed]

One reading blocks a photo from a second post, and the other lets it through unseen.

Parked as P2, then settled on 2027-01-01 in [4-decisions.md](4-decisions.md): it does not count.

### Proj-7: No page held a failed or unknown group [fixed]

Groups, the Queue and the History each left it out, and the Inbox only lists.

Fixed: it stays in Groups, with its reason.

### Proj-8: The culling check named nothing to look at [fixed]

It said "it works as before", and only for a page never set up.

Fixed: it names the actions, and covers both cases.

### Proj-9: The loose-photos check could not be run from its setup [fixed]

It lacked the account, the album, the Mistral key and two permissions.

Fixed: all are listed.

### Proj-10: The motivation gave no reason for three features [fixed]

Settings, Ungrouped and suggested text had none, and the promise about place and time had no shared rule.

Fixed: both files have what was missing.

### Proj-11: Out of Scope was not the whole list [fixed]

It lacked the phone, and what happens on Pixelfed after a post.

Fixed: both are listed.

### Proj-12: Two checks could not pass in their own feature [fixed]

One needed every page, and the other the Queue's button. The Queue also relied on the Inbox.

Fixed: each asks only for what is built, and the Queue says what it does without the Inbox.

### Proj-13: Small faults in the text [fixed]

Two long bullets, an outdated milestone and a mention of D10.

Fixed: all of them.
