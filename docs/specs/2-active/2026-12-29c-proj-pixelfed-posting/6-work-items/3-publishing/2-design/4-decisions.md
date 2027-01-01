---
created: 2026-12-29
updated: 2027-01-02
---

# Decisions: Publishing and the History

No decision is open.

## Assumptions

- Pixelfed finishes a request, or gives it up, within ten minutes of receiving it. If one takes longer and has not attached a photo by the time of the look, publishing again could make a second post.
- Pixelfed lists the account's own posts newest first with their media IDs, as both versions' source does. If a server leaves some out, step 5 of the look still catches a post made within the last 1 hour 50 minutes.
- An answer of 4xx comes from Pixelfed or from a proxy that did not pass the request on. A proxy that answers 4xx, other than 408, after passing it on would make a post look failed when it exists. The Idempotency-Key then guards a second press for an hour.
- The pictures of the History may fill the disk slowly. If they ever matter, the History can keep smaller ones, or those of the last year alone.
