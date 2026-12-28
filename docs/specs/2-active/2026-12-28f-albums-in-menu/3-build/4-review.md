---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. The verdict was not ready, with four findings. All are fixed, and the build is ready for its pull request.

Test coverage is in [review-test-coverage](review-test-coverage/1-index.md).

### Build-1: Putting back many photos took time with the square of their count [fixed]

AlbumRemoval.without (Culling Page, new), at src/page/session/albums/album-removal.ts:13, searched the whole list of photos once for each photo. AlbumTicks.buildRow (Culling Page, new), at src/page/hooks/grid/album-menu/album-ticks.ts:67, did the same, and runs after every change while the menu is open. With 20,000 photos each took about 0.4 seconds, and twice the photos take four times as long. Shift-click can select that many in the timeline.

Fixed: both look the photos up in a Set, and now take under 5 milliseconds. Those timings were not kept as a test, since they cover no branch of their own.

### Build-2: Each card was drawn twice for the observer's first report [fixed]

[The card's design](../2-design/3-the-card.md) says that keeping the same object avoids this. React still ran CardAlbums (Culling Page, new) once more when useCardRoom (Culling Page, new), at src/page/hooks/grid/card/use-card-room.ts:35, set the very same object. A test that counted the draws showed one more after the first report, and none after later ones.

Fixed: useCardRoom sets nothing when the room is unchanged. The new case in card-albums.test.tsx failed before the fix. In headless Chrome, cards 190, 215 and 260 pixels wide drew the same lines before and after it. They stayed 304 pixels high as a Group label came and went, and no list spilled out.

### Build-3: Rules of the design had no test that could fail [fixed]

Every line was covered, yet 16 of 43 rules broken on purpose failed no test. Among them:

- src/page/hooks/grid/album-menu/use-album-ticks.ts:25 - the row stays in the list before the menu hears which photos came out
- src/page/hooks/grid/album-menu/album-ticks.ts:67 - photos back in an album are no longer there to put back
- src/page/session/cull-session-repository.ts:68 - two albums can change at once, and finishing one leaves the other held
- src/page/session/albums/session-album-remover.ts:37 - a put-back waits for a change under way to the same album
- src/page/views/grid/album-menu/ticked-albums.tsx:59 - a waiting row uses aria-disabled

Fixed: nine new cases, that of Build-2 included, and three added assertions, and 14 of the 16 now fail a test. The other two are the line height and line clamp of the card's list, which only a browser shows.

### Build-4: One test builder was written three times [fixed]

session-album-remover.test.ts, putting-photos-back.test.ts and album-removal-report.test.ts each held the same builder of an AlbumChangeOutcome (Culling Page, new). The repo keeps shared builders in src/testUtils.

Fixed: all three use anAlbumChangeOutcome (src/testUtils/an-album-change-outcome.ts, new).

### Checks

| Check             | Result                                                                                               |
|-------------------|------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass after Build-2. The handoff's departures hold, and the README matches the design's text          |
| Unrequested edits | Pass: none found in the diff from 0c913b4                                                            |
| New branch tests  | Pass after Build-3                                                                                   |
| Leftovers         | Pass: no TODOs, debug logging, old names or private paths in the added lines                         |
| Rules             | Pass after Build-1 and Build-4: read against the code-generation and code-unit-tests skills          |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                  |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores   |
| Line moves        | Pass: AnswerLogger, UndoShortcut, spyOnAlbumChanges and the split test setups each have a job to name |
| Gate              | Pass: bun run verify after the last fix, with 1252 tests                                             |

### Not Checked

- The handoff's other Chrome checks, of the menu, the scrolling and a slow Immich, were not repeated. The fixes change no markup, style or key.
- What the design says of Immich v4.0.1 was taken as read, and no real Immich was asked. The [acceptance criteria](../1-requirements/2-acceptance-criteria.md) are still to be run by hand.

### Open questions

None.

### Pre-existing

None.
