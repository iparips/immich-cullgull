---
created: 2026-12-28
updated: 2026-12-28
---

# References

Line numbers are those of commit 432f307.

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D8, and D10 to D13

## What Shows

- src/page/hooks/use-screen.ts:51-139 - holds the view today, and is rewritten
- src/page/hooks/use-grid-place.ts:7-27 - where the grid was, and LastView, which useLastView (new) will build
- src/page/views/app.tsx:6-13 - holds the chosen album today
- src/page/views/album-view.tsx:18-99 - reads the album, chooses the view, and holds the filters
- src/page/views/album-picker.tsx:7-14 - ChosenAlbum and the timeline's name
- src/page/hooks/grid/grid-arrangement.ts:5-23 - the filters and "Group by month"
- src/culling/photo-filter.ts:5-31 - the marks, the year and the orientation
- src/page/hooks/photo/photo-actions.ts:13-19, 62-64 and 101-104 - opens a group, and shows the next photo after archiving
- src/page/views/weekly-picks/weekly-picks-view.tsx:26-62 - closes once its screenshots are deleted, and needs no change

## Groups

- src/culling/cull-state.ts:30 and 45-68 - builds, selects, finishes and replaces groups by place
- src/culling/time-grouper.ts:22 and src/culling/photo-group.ts:2-13 - build groups
- src/page/hooks/group-opener.ts:5-13 - selects a group and passes on its photos
- src/page/hooks/grid/grid-actions.ts:109-113 - selects the group of a label clicked
- src/page/hooks/grid/grid-opener.ts:4-8, src/page/hooks/grid/leaving-screens.ts:11-30 - pass on the group to open
- src/page/hooks/side-by-side/group-comparison.ts:9-35 - takes a photo out, finishes the group, and opens the next
- src/page/hooks/grid/selection-actions.ts:14-17 - groups the selected photos, and gains the button's action
- src/page/views/grid/console/view-section.tsx:56-78 - the controls that group, where the button goes
- src/page/views/grid/album-grid.tsx:11-18 and 39 - passes the reason on to the console
- src/page/views/grid/console/grid-console.tsx:41-44 - the message at the foot, where the reason goes

## The Session And The Server

- src/page/session/cull-session.ts:8-36 - what the session holds, and moveOn and trashGroupUnpicked
- src/page/session/cull-session-repository.ts:23-52 - every change to groups passes through its change method
- src/page/session/session-opener.ts:12-22 - reads the album, and is where stored groups join it
- src/page/hooks/use-cull-session.ts:10-12 - opens the session, and never closes it
- src/page/session/group-mover.ts:11-22 and src/page/session/moves/session-photo-mover.ts:18-29 - finish a group
- src/page/session/cull-session-factory.ts:31-64 and 94-112 - wire the two
- src/server/static-files.ts:18-20 - turns a path into a file
- package.json, the build script - loads the script and styles by relative path
- vite.config.mts:5-12 - gains setupFiles
- README.md - gains the text in [5-tasks.md](5-tasks.md)
