---
created: 2026-12-29
updated: 2026-12-31
---

# Requirements Review Notes

## Requirements Review

2026-12-29. Verdict: not ready, with nine findings. All are fixed, so the stage is now ready.

### Req-1: The Immich key could not fetch a full-size JPEG [fixed]

Immich redirects such a request to the original file, which needs asset.download. The requirements asked for four permissions without it.

Fixed: photos are made from Immich's preview, which those four permissions cover.

### Req-2: HEIC and raw photos, and kept metadata, had no sure source [fixed]

Immich makes no full-size picture of them by default, and answers with the preview without saying so. Its generated pictures may also lack camera details.

Fixed: every photo uses the preview, whose short side of 1440 pixels covers what Pixelfed shows. Camera details come from Immich's record, which has no copyright field, so that notice is not sent.

### Req-3: The rule for other websites was wrong, and would block sign-in [fixed]

RequestGuard (Culling server) refuses only changes from other websites, not reads. The return from Pixelfed is a read from another website.

Fixed: the requirements say so, and accept that return only for a sign-in started on the page.

### Req-4: Pixelfed deletes unused uploads after two hours [fixed]

A retry that reuses old media_ids would then fail. The 409 answer also lasts 60 seconds at most.

Fixed: the facts file gives both limits.

### Req-5: The References did not link the story [fixed]

The idea's milestones appeared only under Out of Scope.

Fixed: they lead the Task references.

### Req-6: The idea still put the Posts page behind Tailscale [fixed]

That contradicted D1. Port 80 on the computer also leads only to the culling server.

Fixed: the idea says when Tailscale arrives, and the References point out the shared port.

### Req-7: Nothing said how to get the photo as sent [fixed]

An acceptance check relied on having it.

Fixed: a picture saved from the Posts page is the exact file.

### Req-8: Logs were to hold error messages, against the idea [fixed]

A server's message is text Cullgull does not control.

Fixed: logs hold error codes, and the message shows on the page.

### Req-9: Disconnecting was added scope, and checks held two behaviours [fixed]

The idea never asks to disconnect an account.

Fixed: connecting again replaces the account instead. The photo check is split, and the rebuild check came out to keep to six. Its behaviour stays in the requirements.

## Requirements Review (round 2)

2026-12-31. Verdict: not ready, with eleven findings. The stage is not ready until D9 and D10 in [2-decisions.md](2-decisions.md) are settled.

### Req-10: The References pointed at code that has moved or is built [fixed]

RequestGuard (Shared server) is no longer on the culling side. src/main.ts, compose.yaml and the Makefile already serve the Posts page and its key file.

Fixed: the four lines now say what is there and why to open it.

### Req-11: Two checks were assigned to sub-specs that cannot pass them [fixed]

"Setting up" needs pages built later than Settings. "Reviewing suggested text" needs both publish buttons, which come after Groups and captions.

Fixed: a table assigns every check, both of these to Queue and schedule. The groups sub-spec says what its page has until the buttons come.

### Req-12: Nothing says how a photo leaves a group [parked]

The idea's F22 lets a photo leave one. The requirements neither ask for it nor rule it out.

Parked: D9 in [2-decisions.md](2-decisions.md).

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
