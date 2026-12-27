---
created: 2026-12-28
updated: 2026-12-28
---

# Review

## First Design Review

2026-12-28. The reviewer's verdict: not ready. The stage is ready now that the findings are fixed. The reviewer confirmed the worked examples, the constructors' call sites and the claims about happy-dom.

### Des-1: Line numbers in the references have drifted [fixed]

Seven ranges in 2-design.md started late, ended past the file or missed the code named.

Fixed: each range was read again from commit 2d04855.

### Des-2: Changed methods have no entry in the test plan [fixed]

GridPlace.setCompared, GridScroller.follow, GridActions, PhotoActions, both comparisons' leave and CullSessionFactory had none.

Fixed: each has an entry.

### Des-3: The plan is wrong about which existing tests change [fixed]

It said only words change, though several cases test behaviour that goes.

Fixed: 01-index.md and 06-session.md in unit-tests name the cases that go and those that are rewritten.

### Des-4: A stale list of IDs could open a group by itself [fixed]

The design did not say that the effect in useScreen stays, which sets the screen to the grid once a group closes.

Fixed: 4-closing-a-group.md and interfaces/7-screens-and-comparing.md say so, and unit-tests/11-views.md has a case.

### Des-5: The README text misses the contents list, and one bullet is wrong [fixed]

The new section had no entry in the README's Table of Contents. The first bullet implied that deleting the culled closes the group.

Fixed: both are in 7-readme-text.md.

### Des-6: The second commit leaves out work it needs [fixed]

GridScreen.isPartlyShownAfter, the grid's new ports and the IDs passed to onCompare belonged to no commit.

Fixed: 6-tasks.md names them.

### Des-7: Two constructors and some methods lack their class [fixed]

Fixed: the constructors sit in stubs, and the methods carry their class.

### Des-8: Files with six or more sections have no contents list [fixed]

Fixed: three gained one. The fourth lost a section, since usePhotoList moved to unit-tests/04-returning.md.

### Des-9: A test of returning can pass without the feature [fixed]

happy-dom leaves the page scrolled when the view changes, where a browser puts it at the top.

Fixed: unit-tests/01-index.md says to scroll to the top in those cases.

### Des-10: Returning with no compared photo is not covered [fixed]

Fixed: 4-closing-a-group.md says that there is then no second step.

## Second Design Review

2026-12-28, after favourites were added. The reviewer's verdict: not ready. The stage is ready now that the findings are settled. None was about favourites, bar a comment in Des-16.

### Des-11: The keys X and U cannot have different labels in each view [fixed]

Fixed: CullShortcuts.build takes its labels.

### Des-12: Two present tests of finishPhotos have no place in the plan [fixed]

Fixed: unit-tests/06-session.md drops one and rewrites the other.

### Des-13: The focus does not move when "Auto group" selects the same first photo [fixed]

Fixed: the design says that it stays, and the plan has a case for each outcome.

### Des-14: A present test contradicts what Enter now does [fixed]

Fixed: unit-tests/01-index.md replaces it.

### Des-15: Two changed hooks have no entry in the test plan [fixed]

Fixed: unit-tests/01-index.md names the view tests that cover them.

### Des-16: A README sentence and a code comment go stale [fixed]

Fixed: both have new text.

### Des-17: "Compare the 3 selected" lacks its key in the text [fixed]

Fixed: it names Enter, as the wireframe does.

### Des-18: A delete that finishes late can close another comparison [fixed]

Fixed: it closes only the comparison it was made for, with a case.

### Des-19: Long sections, a miscounted reference and a gap in the file numbers [fixed]

Fixed: the sections have sub-headings and the reference is reworded. The gap in the numbers of 1-requirements stays, since closing it would only break links.
