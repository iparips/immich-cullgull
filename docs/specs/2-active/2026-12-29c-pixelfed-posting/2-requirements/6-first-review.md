---
created: 2026-12-29
updated: 2026-12-31
---

# First Review, Before the Split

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
