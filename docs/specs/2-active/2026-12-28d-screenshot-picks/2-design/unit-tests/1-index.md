---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

No test calls Mistral or Immich. Screenshots in tests are made-up bytes, and the names and addresses are invented.

- [2-mistral.md](2-mistral.md) - the Mistral client
- [3-reading.md](3-reading.md) - checking an answer, reading one screenshot, and merging
- [4-server.md](4-server.md) - reading them all, the settings, the route and the log
- [5-page.md](5-page.md) - the request, the session, the selection and the choice of view
- [6-weekly-picks-hooks.md](6-weekly-picks-hooks.md) - copying, reading, the markdown and the report
- [7-views.md](7-views.md) - the views
- [8-deleting.md](8-deleting.md) - deleting photos by choice on the server

## Test Doubles

- Tests of MistralRequestSender give it a FetchFn mock, as src/immich/tests/immich-request-sender.test.ts does.
- Other server tests build a real MistralRequestSender whose askForJson is a spy. aFakeMistral (new) in src/server/tests/fakes.ts returns both, beside aFakeImmich.
- Page tests use aPageApi, which gains readWeeklyPicks, and aCullSession.
- Server and Mistral tests start with the line that sets Vitest's node environment, as the present ones do.
- Tests of the waits use vi.useFakeTimers.
- Tests that copy stub navigator with vi.stubGlobal, as src/page/views/tests/copy-name-button.test.tsx does.
