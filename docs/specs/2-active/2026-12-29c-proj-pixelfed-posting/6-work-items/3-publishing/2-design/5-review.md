---
created: 2026-12-29
updated: 2026-12-29
---

# Design Review Notes

## Design Review

2026-12-29. Verdict: not ready, with 15 findings. All are fixed, so the stage is ready once sub-spec 2 is.

### Des-1: Five constructors broke the lint rule on parameters [fixed]

ESLint allows four. Upload, Attempt, Delivery, GroupRefresher and PostingServer had more.

Fixed: the three models are interfaces, and the other two keep four.

### Des-2: The Idempotency-Key does not cover a slow request [fixed]

Pixelfed holds a running request's key for 60 seconds, and the hour starts once the post exists. The design claimed an hour. A second post could follow a request slower than two minutes.

Fixed: the wait is ten minutes, and 2-double-posts.md states the gap that is left. The reviewer left the choice to the user. The requirements settle it: a missed post is better than a double one.

### Des-3: A post that was only unknown would show a failure [fixed]

Both reasons shared one field.

Fixed: failure and doubt are kept apart.

### Des-4: Times would show in UTC [fixed]

The container's clock is not the user's.

Fixed: the server sends an ISO time, and the page formats it.

### Des-5: DeliveryRepository.markCreateSent was not guarded [fixed]

It is the last save before the request that makes a post.

Fixed: it throws unless the post is publishing and the attempt is its last.

### Des-6: A second tab could change a locked post's text [fixed]

The text was saved before the post was found to be locked.

Fixed: the check, the save and DeliveryRepository.begin run with nothing between them.

### Des-7: The name of the uploaded file was not given [fixed]

The camera's own name can hold a date, which must not leave.

Fixed: it is photo-{position}.jpg.

### Des-8: The published time had two meanings [fixed]

A lost post can be found days later.

Fixed: it is the server's time.

### Des-9: Some construction sites were not named [fixed]

Tests and builders of sub-spec 2 stop compiling.

Fixed: a table in interfaces/6-server-and-page.md names them.

### Des-10: The tests need the Node environment [fixed]

Under happy-dom node:sqlite does not load, and a form loses its file name.

Fixed: unit-tests/1-index.md says so.

### Des-11: Unexpected errors were logged as no answer [fixed]

A full disk would have been blamed on Pixelfed.

Fixed: the log carries a cause.

### Des-12: A label was only in the pictures [fixed]

The text did not have the row of the history.

Fixed: 1-design.md has it.

### Des-13: PostingServerFactory.build had no test heading [fixed]

Its new case sat under another method.

Fixed: it has a heading and its file.

### Des-14: Methods were named without their class [fixed]

Two notes in interfaces/3-deliveries.md did so.

Fixed: both name DeliveryRepository.

### Des-15: Text rules were breached [fixed]

1-design.md had six headings and no table of contents, and classes lacked their system.

Fixed: the log table moved to interfaces/5-looking.md, and the first mention in each file carries the system.

## Design Review (round 2)

2027-01-02, after the revision. Verdict: not ready, with 14 findings. All are fixed. The design is ready for commits 1 to 9. Commit 10 waits for Ungrouped's design, and is reviewed once it is written.

See [10-second-review.md](10-second-review.md).
