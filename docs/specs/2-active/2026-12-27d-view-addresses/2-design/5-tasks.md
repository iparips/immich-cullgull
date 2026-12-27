---
created: 2026-12-27
updated: 2026-12-27
---

# Build Order

Each step is one commit that leaves the tests green. fallow fails code that nothing uses, so each step brings its own callers.

1. Groups by id: PhotoGroup, CullState, the group arguments on the session, and onCompare passing a group's id. useScreen still holds the view in React state: showGroup takes the id and selects that group. CompareView's key becomes the group's id.
2. Keeping groups: GroupRepository, CullSessionRepository.openAlbum and SessionContents.isAlbumRead, with AlbumView waiting for it. README: the kept groups.
3. DeleteGroupButton, GridActions.deleteGroups, CullState.findGroupsOf and CullState.deleteGroupsOf. README: the button.
4. The server and the build: StaticFiles.read, and the flag below.
5. The addresses: everything in [4-addresses.md](interfaces/4-addresses.md), and the views in [5-views-and-server.md](interfaces/5-views-and-server.md). README: the addresses.

## The Build Flag

The build script in package.json gains `--public-path=/`:

```text
NODE_ENV=production bun build src/page/index.html --outdir dist --minify --public-path=/
```

dist/index.html then loads /index-HASH.js and its styles from the root, whatever the page's address. This was tried on 2026-12-27 with bun 1.3.13. Requests to /api already start at the root.

## README Text

Under What It Does, after the bullet on looked-at groups:

> - Keeps your groups in the browser, so reloading or closing the page loses none.
> - Gives every view its own address, so the browser's back button, reload and bookmarks work.

A new section after Keyboard Shortcuts:

> ## Addresses And Going Back
>
> Each album, photo and group has its own address, which you can reload or bookmark. The browser's back button goes back one view at a time, through every photo you stepped through. Chrome remembers the last 50 steps in a tab.
>
> - Going back from a group only leaves it. "Next group" and "Back to the grid" finish it.
> - An address of a deleted photo or a finished group opens the album's grid, and says why.
> - "Show unpicked" and the year you chose are part of the address too.
> - Photos you compare without a group come back after a reload, but not from a bookmark.

A new section after that one:

> ## Groups
>
> Groups are kept in the browser you made them in, for each album. A group goes once you finish it, or take out its last photo.
>
> To drop a group you do not want, select one of its photos in the grid and press "Delete group, keep photos". The photos stay in the album, and can be grouped again.
>
> Clearing the browser's data for localhost also clears the groups. With one album open in two tabs, the last change to the groups wins.
