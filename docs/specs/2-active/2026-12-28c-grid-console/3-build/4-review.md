---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. The verdict was not ready, with four findings. All are fixed, and the build is ready for its pull request.

Test coverage is in [review-test-coverage](review-test-coverage/1-index.md).

### Build-1: A refused favourite could stay on the page [fixed]

src/page/session/mark-saver.ts:93, MarkSaver.finishPhoto. When Immich refused a favourite and then saved a later mark on the same photo, the page kept showing the favourite and said nothing. The requirements say that it goes back to what Immich holds and says why.

Fixed: MarkSaver remembers the failure until the photo's last change is answered. A new test failed before the fix.

### Build-2: The grid jumped when a delete finished after leaving the group [fixed]

src/page/hooks/grid/use-album-grid.ts:36. With Escape pressed before the server answered a delete, the grid showed the group just left. It then scrolled to the next group once the delete finished, which the session selects by itself. The requirements' assumptions say that the grid does not scroll to it. The old code did the same, by reading it.

Fixed: the new hook useSelectedGroupStart moves the focus only for a group the user selects. A test covers it.

### Build-3: Enter pressed the copy button again [fixed]

src/page/hooks/use-blur-on-click.ts:7. CopyNameButton stops its click from reaching the window, so useBlurOnClick never took the focus from it. The next Enter copied the name again instead of opening a view.

Fixed: useBlurOnClick now listens on the way down to the button. A new test failed before the fix.

### Build-4: Four behaviours had no test [fixed]

Three are in the design's test plan: a photo at the window's very top, the header without an undo button, and the message side by side. The fourth is that photos compared without a group close after "Delete the unpicked" (src/page/hooks/use-screen.ts:39).

Fixed: each has a test. The fourth was seen to fail with that line broken.

### Checks

| Check             | Result                                                                                                             |
|-------------------|--------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass after Build-1 to Build-3. The handoff's departures are in the design. useSelectedGroupStart is only here      |
| Unrequested edits | Pass: none found in the diff from 9b1cd87                                                                          |
| New branch tests  | Pass after Build-4. The small gaps left are in the coverage files                                                  |
| Leftovers         | Pass: no TODOs, debug logging, private paths or old names in the added lines, the source or the README             |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                                  |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores                 |
| Line moves        | Pass: the splits listed in the handoff each have a name that says what they do                                     |
| Gate              | Pass: bun run verify after the last fix, with 769 tests                                                            |

### Checked In Chrome

The review ran headless Chrome with real mouse and key input, 4,000 made-up photos and a stand-in server. This was before Build-4's last test, which changed no code of the page.

- After a click on a copy button, Enter opened the selected group.
- After a refused favourite and a saved mark, the star was off and the message showed.
- After Escape during a delete, the grid stayed where it was once the delete finished.

The rest of what the handoff says was checked in Chrome was not repeated. Nothing was sent to a real Immich, and the checks in [3-acceptance-criteria.md](../1-requirements/3-acceptance-criteria.md) are still to be run by hand.

### Open questions

None.

### Pre-existing

None left.
