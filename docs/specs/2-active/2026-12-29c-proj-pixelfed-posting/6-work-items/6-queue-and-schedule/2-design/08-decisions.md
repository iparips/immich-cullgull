---
created: 2027-01-02
updated: 2027-01-02
---

# Assumptions

No decision is open. The requirements settled D15 to D17, in [3-decisions.md](../1-requirements/3-decisions.md).

## Assumptions

- Approving says that the text is done, so the five minutes of D17 count only from a change made after it. Otherwise a group approved at 17:59 would miss 18:00 by four minutes. If the user edits again right after approving, that change does count.
- Immich answering 404 for a preview means that this photo cannot be prepared, and so sends the group back. If Immich does so for a while after an import, a group could go back for no lasting reason. Its page shows each picture before it is approved, so the file is normally made by then.
- Immich answering 403 is a fault of the key, and is tried again. If it means one photo that the key may not see, the group stays first and no other goes out until the user acts. The Queue page names the trouble.
- Bun gives up on a request that gets no answer after 5 minutes, as tried with Bun 1.3.13. The requests to Immich set no limit of their own. If a later Bun waits for ever, a silent Immich would hold up the schedule, and ImmichRequestSender (Shared) needs a limit.
- A timer in Bun goes on after the computer wakes, with at most its 15 seconds left. If it stops instead, posts wait until the container restarts.
- The Queue holds a few hundred groups at most. Working out 300 dates took under 40 ms, for each reading of the view. If it holds thousands, the page needs dates for the first ones alone.
