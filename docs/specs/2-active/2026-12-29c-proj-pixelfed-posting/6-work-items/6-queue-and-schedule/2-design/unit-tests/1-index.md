---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests

One heading for each method that is new or changes. Paths are from src/posting. Every test uses vitest, with real classes over openTestDatabase (testUtils) where a database is involved, as the tests of src/posting/publishing do.

- [2-settings.md](2-settings.md) - the posting times, and the migration
- [3-deliveries.md](3-deliveries.md) - the fault of a failure, and the posting time of an attempt
- [4-queue.md](4-queue.md) - the approved groups and the latest turn
- [5-queue-services.md](5-queue-services.md) - pausing, checking the photos, and the view
- [6-publishing-and-approving.md](6-publishing-and-approving.md) - faults, refusals, approving and retry times
- [7-schedule.md](7-schedule.md) - what a turn does next, tries, and the pulse
- [8-crashes.md](8-crashes.md) - one group for each posting time, through stops, sleep and "Publish now"
- [9-server-and-page.md](9-server-and-page.md) - routes, wiring and the page

8-crashes.md is the one that matters most. It checks the promise itself, with the real classes, against FakePixelfedServer (testUtils).
