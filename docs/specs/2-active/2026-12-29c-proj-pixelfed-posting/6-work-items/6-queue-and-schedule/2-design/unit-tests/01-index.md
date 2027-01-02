---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests

One heading for each method that is new or changes. Paths are from src/posting. Every test uses vitest, with real classes over openTestDatabase (testUtils) where a database is involved, as the tests of src/posting/publishing do.

- [02-settings.md](02-settings.md) - the posting times, and the migration
- [03-deliveries.md](03-deliveries.md) - the fault of a failure, and the posting time of an attempt
- [04-queue.md](04-queue.md) - the approved groups and the latest turn
- [05-queue-services.md](05-queue-services.md) - pausing, checking the photos, and the view
- [06-publishing-and-approving.md](06-publishing-and-approving.md) - faults, refusals, approving and retry times
- [07-schedule.md](07-schedule.md) - what a turn does next, tries, and the pulse
- [08-crashes.md](08-crashes.md) - one group for each posting time, through stops, sleep and "Publish now"
- [09-server-and-page.md](09-server-and-page.md) - routes, wiring, sentences and hooks
- [10-pages.md](10-pages.md) - what each page shows
- [11-joining.md](11-joining.md) - what joins Suggested text and Inbox

08-crashes.md is the one that matters most. It checks the promise itself, with the real classes, against FakePixelfedServer (testUtils).
