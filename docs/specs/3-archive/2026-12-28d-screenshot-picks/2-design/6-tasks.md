---
created: 2026-12-28
updated: 2026-12-28
---

# Weekly Picks Build Order

## The Commits

Each leaves the tests green, and brings its own callers, since fallow fails code that nothing uses.

1. Read screenshots on the server. The wire models, src/mistral, src/server/weekly-picks, WeeklyPicksRoutes, the two settings in ServerConfig, PageServer's error and log line, and main.ts. With them go .env.example and the two lines in AGENTS.md.
2. Show the list. AlbumContents.hasMistralKey, PageApi.readWeeklyPicks, SummariseButton, WeeklyPicksView without its Commit section, the changes to useScreen, usePhotoSelection, GridOpener, useAlbumGrid and CommitSection, and the styles. The README's setup text goes here.
3. Copy and delete. The return value of useCopy, MoveActionFactory.buildCopyAndDelete, useCopyAndDelete and CopyAndDeleteSection. CullSession.trashUnpicked does the deleting as it is. The README's "Summarising Screenshots" section its bullet under "What It Does" and the line on Commit go here.

## Limits The Linter Holds

- useScreen is at its 20 lines. A helper beside useGridPlace returns showGrid, showPhotos, replaceViewed and the three new fields, spread as useGridPlace is.
- useAlbumGrid is at 20 lines too, so startSelectedIds goes into the present call of usePhotoSelection. Its file has 114 of its 120 lines, and this change adds about five.
- buildRoutes in main.ts is at 20 lines. buildImageServices takes the place of its line for imageReader.
- A component in a .tsx file may have 60 lines.
- A test file holds 240 lines, not counting blank ones and comments. album-grid.test.tsx has 229, so the new cases go in a file of their own.
- A constructor takes four parameters at most, which is why ServerConfig takes one MistralSettings.

## Styles

In src/page/styles.css, a .weekly-picks block. The rules on .compare that make the album fill the window, .album:has(.compare) among them, apply to it too. Under the toolbar, two equal columns scroll on their own: the list on the left, the screenshots on the right. The pre element wraps its lines. Under about 900 pixels the columns stack and scroll as one.

## To Check While Building

happy-dom does no layout and the tests call no real service, so check these in headless Chrome with made-up screenshots and a stand-in for Mistral:

- A long name or address wraps, and the page does not scroll sideways.
- A large screenshot, tall or wide, fits the right column and the window whole. The list stays beside it.
- "Cancel" during a reading reaches the server. Its log shows no error, and the stand-in gets no further request.
- A reading longer than 255 s still arrives. Have the stand-in hold its answers for 260 s.
- "Summarise the 3 selected with Mistral" fits the console, which is 250 pixels wide. It may wrap to two lines, as any label there may.
- Copying works in the click that starts it, with the delete following.

Reading real screenshots needs the user's key, so it is left to the [acceptance criteria](../1-requirements/3-acceptance-criteria.md).
