---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff To Review

2026-12-28. Built from ab89dd6, in three commits on screenshot-picks. The gate is `bun run verify`, and its every step passed: the first commit through the command itself, the other two with formatting first and the rest run side by side.

The design files are brought up to date with each of these departures:

- PickMerger.mergeRepeats was PickMerger.merge in the design. fallow took a method named merge for a recursive object merge.
- WeeklyPicksReader.read aborts inside the task that failed, not in a catch around them all. The limiter starts the next screenshot as soon as a task ends, so one more image would have gone to Mistral.
- MistralRequestSender ends its wait between tries when the request is aborted. The design did not say.
- WebAddress.findFull takes mailto: and the like for a scheme, so such a text is no web address.
- PicksMarkdown puts a backslash before every = or % that another one follows, so that three in a row cannot leave a pair.
- The message that the copy failed goes once a copy works, not at the press itself.
- One screenshot reads "Mistral is reading 1 screenshot".
- JsonText, SingleLineText, ScreenshotCaption, useFocusAfterLarge, SentScreenshot and WeeklyPicksScreen are parts the design did not name.
- The AlbumView cases are in album-weekly-picks.test.tsx, since album-view.test.tsx is near its limit.

Findings cleared:

- fallow security, prototype pollution, WeeklyPicksReader.sort (src/server/weekly-picks/weekly-picks-reader.ts): a false match on the name merge, gone with the rename above
- fallow unused-class-member, GridOpener.summarise (src/page/views/grid/console/summarise-button.tsx): its caller now names the GridOpener type, which fallow follows
- max-depth, MistralRequestSender.send (src/mistral/mistral-request-sender.ts): moved the fetch into MistralRequestSender.fetchText
- max-lines-per-function, PicksReport.describe, usePhotoSelection and AlbumScreen: shortened the first two, and split WeeklyPicksScreen from the third
- naming-convention, buildPlaceChanges (src/page/hooks/use-screen.ts): setPlace became setPlaceFn

Checked in headless Chromium, with made-up screenshots and stand-ins for Immich and Mistral:

- Every check in [6-tasks.md](../2-design/6-tasks.md) passed, the reading held for 260 s included.
- The headless browser refuses the clipboard unless it is granted, so the copy ran with it granted. The write did happen while the click still counted as the user's.
- No real screenshot was read, so how well the model reads is untested.
