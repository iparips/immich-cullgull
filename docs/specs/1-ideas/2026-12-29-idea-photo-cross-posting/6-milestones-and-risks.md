---
created: 2026-12-29
updated: 2027-01-01
---

# Milestones and Risks

## 11. Build Milestones

1. Refactor: split the code into shared, culling and posting folders, with the import rules enforced and nothing changed for the user.
2. Container: run Cullgull as it is now from Docker Compose.
3. Pixelfed: connect, set it up in Settings, group photos, review the captions and alt text Mistral suggests, prepare images, then approve groups for a queue that publishes on a schedule, or publish at once. The Posts page answers only on the computer, with no login yet. Includes encryption and history.
4. Writing photo descriptions in Cullgull. Mistral uses those already in Immich from 3 on. The rest of the inbox and drafting moved into 3.
5. Phone alerts. The schedule and its retries moved into 3.
6. Instagram: Tailscale and the login it gives the Posts page, temporary image addresses, containers, carousels and token refresh.
7. The link from the culling page, then the Facebook sharing test.

Each milestone leaves a working tool. Before milestone 6, prove that Meta can fetch an image through Funnel.

## 12. Risks and Open Questions

### Risks

| Risk                                                                       | Response                                                                                |
|----------------------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| An unread AI caption is wrong in public                                    | F10, the preview and Pause. Deleting afterwards does not recall copies on other servers |
| Meta's servers cannot fetch through Funnel                                 | Test before building Instagram. An object storage bucket is the fallback                |
| Mac asleep or Docker stopped at a slot                                     | F20 catches up once. Set Docker to start at login                                       |
| Pixelfed's default limits are far below Instagram's                        | F21 alerts, and the preview shows what each platform will get                           |
| Tags or descriptions set in the inbox may override later Lightroom changes | Finish keywords and captions in Lightroom before adding photos to the album             |
| Cullgull is a public repo                                                  | Keep the publisher off unless configured. Commit no hostname, account or token          |
| The refactor touches most of about 550 source files                        | Do it with no other work in flight, moving files in separate commits from any splitting |

### Open Questions

None. Phone alerts go through [ntfy](https://ntfy.sh), saying only that something needs attention.

### Unverified

- Whether API posts reach Facebook through Accounts Center.
- Instagram's daily cap: 50 or 100. One post a day stays far below either.
- Your Pixelfed server's version, limits and Idempotency-Key support.
- Whether republishing one Instagram container can ever make a second post.
- Whether Meta can fetch images through Tailscale Funnel.
