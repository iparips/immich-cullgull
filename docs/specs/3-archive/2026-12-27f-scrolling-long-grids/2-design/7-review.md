---
created: 2026-12-28
updated: 2026-12-28
---

# Design Review Notes

## Design Review

2026-12-28. The reviewer's verdict was not ready. All eight findings are fixed, so the stage is now ready.

### Des-1: A scroll was not drawn in the same frame [fixed]

No file said how. In a throwaway build in headless Chrome, plain state updates left a gap in about half the frames at 1,000px a frame, and flushSync in none.

Fixed: the design names flushSync, with a unit test for it.

### Des-2: The README was left stale [fixed]

Commit 959e906, made while the design was being written, says that large albums and the timeline can be slow.

Fixed: 4-changed-files.md holds the new text, and step 2 brings it.

### Des-3: The rule for resizing at the top of the page was unclear [fixed]

Narrowing the window there can push the focused photo off screen, and only the toolbar case was planned.

Fixed: one rule covers both, checked in the throwaway build, with a test case added.

### Des-4: A line reference ran past the end of its file [fixed]

The design cited photo-cells.tsx:21-56, which has 54 lines. The two deleted files were missing from the references.

Fixed: both corrected.

### Des-5: The requirements review contradicted the acceptance criteria [fixed]

Req-3 described a check that the design had replaced with a unit test.

Fixed: Req-3 says so.

### Des-6: The layout stub left two traps [fixed]

happy-dom does not expand repeat(), and the stub cannot move the grid for the toolbar case.

Fixed: the test plan says how to handle each.

### Des-7: Some methods lacked their class [fixed]

The pseudocode for DrawnPhotos, GridScroller and useDrawnPhotos named methods of other classes bare.

Fixed: each names its class.

### Des-8: Two breaches of the text rules [fixed]

The design had seven sections and no table of contents, and some assumptions ran to three sentences.

Fixed: the design has five sections, and the assumptions are shorter.
