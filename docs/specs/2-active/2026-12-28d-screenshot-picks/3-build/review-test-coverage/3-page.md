---
created: 2026-12-28
updated: 2026-12-28
---

# The Page

## PageApi.readWeeklyPicks And useWeeklyPicks

```text
[y] posts each ID and isEdited, with the signal
[y] reading, read, or refused
[y] tryAgain -> clears the failure, and sends the same photos
[y] closing -> aborts, and ignores what comes after
```

- page-api.test.ts: posts only the ID and isEdited of each screenshot
- use-weekly-picks.test.ts: one case or more for each of the others

Gaps: none.

## useScreen, usePhotoSelection And GridOpener.summarise

```text
[y] showWeeklyPicks -> the photos sent, in the album's order, kept once deleted
[y] closeWeeklyPicks -> the grid, or nothing when another view shows
[y] any other view -> drops the photos
[y] the grid starts with those still listed selected
```

- use-screen.test.ts, use-photo-selection.test.ts and grid-weekly-picks.test.tsx: one case for each line
- album-weekly-picks.test.tsx: there and back, through the whole album view

Gaps: none.

## SummariseButton

```text
[y] nothing selected -> disabled, with no reason
[y] no key -> disabled, naming the setting
[y] photos moving -> disabled, saying so
[y] else -> passes on the selected IDs
```

- summarise-button.test.tsx: one case for each line

Gaps: none.

## PicksMarkdown, PicksReport And ScreenshotCaption

```text
[y] picks, quotes, both or neither
[y] an address, a source, or neither in the brackets
[y] markdown characters, and pairs of = or %, are escaped, but not in an address
[y] a line for each thing left out
[y] a caption for a pick, a quote with or without its author, nothing, and unusable
```

- picks-markdown.test.ts and picks-report.test.ts: one case or more for each of their lines
- weekly-picks-view.test.tsx: the captions

Gaps: a reading in which every answer is unusable has no case. It shows two lines, as the open question in the review notes says.

## useCopyAndDelete And MoveActionFactory.buildCopyAndDelete

```text
photos = the list's, still in the album and not kept
  [y] the copy fails -> says so, deletes nothing
  [y] the copy works -> deletes them, and takes that message away
    [y] all went -> closes
    [y] some did not -> stays
  [y] blocked -> disabled, with the reason
```

- copy-and-delete-section.test.tsx: one case or more for each line
- move-action-factory.test.ts: the label, with a count and without

Gaps: none.

## WeeklyPicksView And useFocusAfterLarge

```text
[y] reading, failed or read, each with its own toolbar
[y] Escape -> brings the others back when one is large, else closes
[y] one large -> shown alone, its line marked if it has one
[y] the others back -> scrolls to the one that was large, and focuses it
```

- weekly-picks-view.test.tsx: one case or more for each line. The review added the scrolling

Gaps: none.
