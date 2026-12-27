---
created: 2026-12-28
updated: 2026-12-28
---

# Weekly Picks Build Order

## The Commits

Each leaves the tests green, and brings its own callers, since fallow fails code that nothing uses.

1. Read screenshots on the server. The wire models, src/mistral, src/server/weekly-picks, WeeklyPicksRoutes, the two settings in ServerConfig, PageServer's error and log line, and main.ts. With them go .env.example and the two lines in AGENTS.md.
2. Show the list. AlbumContents.hasMistralKey, PageApi.readWeeklyPicks, SummariseButton, WeeklyPicksView without its copy button, the changes to useScreen, usePhotoSelection, ActSection and AlbumGrid, and the styles. The README's setup text goes here.
3. Copy and delete. PhotoMover.trash with its route, PageServer's log of it, and PageApi.trash. Then MoveSender.trash, CullSession.trashPhotos, the return value of useCopy, useCopyAndDelete, and its button. The README's "Summarising Screenshots" section and its bullet under "What It Does" go here.

## Limits The Linter Holds

- useScreen is near its 20 lines. Return its three fields of Place as one spread, as useAlbumGrid does, and move the first Place to a constant that the other places start from.
- CullSessionFactory.buildMoveChanges reaches 20 lines too, so nothing more fits in it.
- buildRoutes in main.ts reaches 20 lines. The reader is built in a function of its own.
- A test file holds 240 lines, not counting blank ones and comments. album-grid.test.tsx has 234 and session-photo-mover.test.ts 229, so the new cases go in files of their own.
- A constructor takes four parameters at most, which is why ServerConfig takes one MistralSettings.

## Styles

In src/page/styles.css, a .weekly-picks block of two columns: the list on the left, which stays in view, and the screenshots on the right. The pre element wraps its lines. Under about 900 pixels the columns stack. A large screenshot stays in view as the list does.

## To Check While Building

happy-dom does no layout and the tests call no real service, so check these in headless Chrome with made-up screenshots and a stand-in for Mistral:

- A long name or address wraps, and the page does not scroll sideways.
- A large screenshot, tall or wide, fits the right column and the window whole. The list stays beside it.
- "Cancel" during a reading reaches the server. Its log shows no error, and the stand-in gets no further request.
- A reading longer than 255 s still arrives. Have the stand-in hold its answers for 260 s.
- Copying works in the click that starts it, with the delete following.

Reading real screenshots needs the user's key, so it is left to the [acceptance criteria](../1-requirements/3-acceptance-criteria.md).
