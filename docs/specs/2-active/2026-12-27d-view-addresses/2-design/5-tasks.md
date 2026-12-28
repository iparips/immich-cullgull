---
created: 2026-12-27
updated: 2026-12-28
---

# Build Order

Each step is one commit that leaves the tests green. fallow fails code that nothing uses, so each step brings its own callers.

1. Groups by ID: PhotoGroup, CullState, the group arguments on the session, and every onCompare passing a group's ID. useScreen still holds the view in React state, with the group's ID beside comparedIds. GroupOpener still selects the group. CompareView's key becomes the group's ID. In use-screen.test.ts the case of showGroup passes an ID.
2. Keeping groups: GroupRepository, CullSessionRepository.openAlbum and SessionContents.isAlbumRead, with AlbumView waiting for it. reset-browser.ts and its setupFiles line, since tests now share stored groups. README: the kept groups.
3. DeleteGroupButton, SelectionActions.countGroups and SelectionActions.deleteGroups, CullState.findGroupsOf and CullState.deleteGroupsOf. README: the button.
4. The server and the build: StaticFiles.read, and the flag below.
5. The addresses: everything in [4-addresses.md](interfaces/4-addresses.md) and [6-hooks.md](interfaces/6-hooks.md), and the views in [5-views-and-server.md](interfaces/5-views-and-server.md). README: the addresses.

Step 5 is large, since the address and React state cannot both decide the view. Its values can go first in a commit of their own only if fallow lets unused exports pass, which it does not today.

## The Build Flag

The build script in package.json gains `--public-path=/`:

```text
NODE_ENV=production bun build src/page/index.html --outdir dist --minify --public-path=/
```

dist/index.html then loads /index-HASH.js and its styles from the root, whatever the page's address. This was tried on 2026-12-27 with bun 1.3.13. Requests to /api already start at the root.

## No Output From TypeScript

tsconfig.json gains `"noEmit": true` in step 5, since bun builds the page and the typecheck script already passes --noEmit. Without it, TypeScript reports that test-files.mjs would be overwritten. That error stops fallow's type-aware pass, which then reports AlbumNavigator.showPhotos and AlbumNavigator.arrange as unused.

## README Text

Under What It Does, after the bullet on looked-at groups:

> - Keeps your groups in the browser, so reloading or closing the page loses none.
> - Gives every view its own address, so the browser's back button, reload and bookmarks work.

Two new sections after The Four Kinds Of Button, both added to the table of contents:

> ## Addresses And Going Back
>
> Each album, photo and group has its own address, which you can reload or bookmark. The browser's back button goes back one view at a time, through every photo you stepped through. Chrome remembers the last 50 steps in a tab.
>
> - Going back from a group only leaves it. "Next group" and "Back to the grid" finish it.
> - An address of a deleted photo or a finished group opens the album's grid, and says why.
> - The filters you chose are part of the address too, and so is "Group by month" once you change it.
> - Photos you compare without a group come back after a reload, but not from a bookmark.
> - Weekly picks do not come back. Their address opens the grid, and nothing is sent to Mistral again.
>
> ## Keeping Groups
>
> Groups are kept in the browser you made them in, for each album. A group goes once you finish it, or take out its last photo.
>
> To drop a group you do not want, select one of its photos in the grid and press "Delete group, keep photos". The photos stay in the album, and can be grouped again.
>
> Clearing the browser's data for localhost also clears the groups. With one album open in two tabs, the last change to the groups wins.
