---
created: 2026-12-29
updated: 2027-01-01
---

# Second Review, Before the Split

## Requirements Review (round 2)

2026-12-31. Verdict: not ready, with eleven findings. The spec has since become a project, where each feature holds its own checks. D9 moved to [Ungrouped](../6-work-items/5-ungrouped/1-requirements/3-decisions.md), and P1 in [4-decisions.md](4-decisions.md) replaces D10.

### Req-10: The References pointed at code that has moved or is built [fixed]

RequestGuard (Shared server) is no longer on the culling side. src/main.ts, compose.yaml and the Makefile already serve the Posts page and its key file.

Fixed: the four lines now say what is there and why to open it.

### Req-11: Two checks were assigned to sub-specs that cannot pass them [fixed]

"Setting up" needs pages built later than Settings. "Reviewing suggested text" needs both publish buttons, which come after Groups and captions.

Fixed: a table assigns every check, both of these to Queue and schedule. The groups sub-spec says what its page has until the buttons come.

### Req-12: Nothing says how a photo leaves a group [fixed]

The idea's F22 lets a photo leave one. The requirements neither ask for it nor rule it out.

Parked as D9, then settled on 2027-01-01 in [Ungrouped](../6-work-items/5-ungrouped/1-requirements/3-decisions.md).

### Req-13: Photo descriptions, and the ban on invented facts, were missing [fixed]

The idea's fourth milestone holds descriptions, and its F10 forbids places, names and dates that are not in them.

Fixed: descriptions are out of scope. Mistral is told to add no place, name or date that is not in the group's title.

### Req-14: A photo given a published tag had no way out [fixed]

The Inbox listed it, but nothing said whether Ungrouped shows it, or what happens to the old tag.

Fixed: it shows under Ungrouped, and grouping it takes the old tag off. The idea's data model says the same of its return for a new group.

### Req-15: The lost-answer check might interrupt nothing [fixed]

`make restart` now builds the image before it replaces the container, so the post could be finished by then.

Fixed: the check uses docker restart cullgull. It has not been tried.

### Req-16: The groups sub-spec did not list the time zone rule [fixed]

Its design shows "Read from Immich at {time}" without a zone.

Fixed: its list of changes has it.

### Req-17: Videos were left to a milestone that does not exist [fixed]

No milestone of the idea plans them.

Fixed: Out of Scope says so.

### Req-18: The album box was described as existing [fixed]

src/posting/page/views/app.tsx shows only the connection.

Fixed: the Settings table calls it new.

### Req-19: The acceptance file was over its limits [fixed]

It had 12 checks and 121 lines, where the format asks for three to six checks and 120 lines.

Fixed in part: the check on time zones is merged into the one on the schedule, and the file is at the 120 lines allowed. Its 11 checks stay, since they cover six sub-specs, each with one to four.

### Req-20: Smaller faults in the text [fixed]

A wrong count of decisions, an outdated reason in D1, two missing tables of contents, an old title and some long bullets.

Fixed, except that bullets of three short sentences stay. With D9 and D10, the decisions file is over 120 lines until they are settled.
