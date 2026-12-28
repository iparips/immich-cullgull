---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage: View Addresses

Coverage is strong: every branch a user can reach has a test, but for the gaps below. This describes the tree after the review's fixes.

- [2-addresses.md](2-addresses.md) - what an address holds, and what it finds
- [3-following-the-address.md](3-following-the-address.md) - the hooks and views that follow it
- [4-groups.md](4-groups.md) - groups by ID, storing them, and the "Delete group" button

In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    App["App [Page]<br/>Responsibility: show the list of albums or one album"]
    PageAddress["usePageAddress [Page, new]<br/>Responsibility: hold the address, and change it"]
    History["BrowserHistory [Page, new]<br/>Responsibility: call window.history"]
    Address["AlbumAddress, GridSearch [Page, new]<br/>Responsibility: read and write an address"]
    Name["useAlbumName [Page, new]<br/>Responsibility: find the album's name"]
    Screen["useScreen, AlbumScreen [Page]<br/>Responsibility: show the view the address names"]
    Finder["ViewFinder [Page, new]<br/>Responsibility: look the address up in the album"]
    Followers["useMissingView, useLastView, useShownGroup, useSentScreenshots [Page, new]<br/>Responsibility: follow the view shown"]
    Navigator["AlbumNavigator [Page, new]<br/>Responsibility: say where each button leads"]
    Comparison["GroupComparison, GroupOpener [Page]<br/>Responsibility: act on one group by ID"]
    Session["CullSessionRepository [Page]<br/>Responsibility: hold the session, and save its groups"]
    Store["GroupRepository [Page, new]<br/>Responsibility: keep groups in localStorage"]
    State["CullState, PhotoGroup [Culling]<br/>Responsibility: change groups by ID"]
    Files["StaticFiles [Server]<br/>Responsibility: serve the page at any view's address"]

    App --> PageAddress
    App --> Name
    App --> Screen
    PageAddress --> History
    History --> Address
    Screen --> Finder
    Screen --> Followers
    Screen --> Navigator
    Screen --> Comparison
    Navigator --> PageAddress
    Followers --> PageAddress
    Finder --> State
    Comparison --> Session
    Session --> Store
    Session --> State
```

Arrows: uses-relationship (client to supplier). StaticFiles (server) only serves the page, so nothing here calls it.

## Gaps

Three lines can be broken with every test passing, and a user could not tell:

- The key on AlbumView in App.render (page). Two albums never follow each other without the list of albums or a page load between them.
- The isAlbumRead check in CullSessionRepository.saveGroups (page session). With nothing read, GroupRepository.save already finds nothing to write.
- The order of the two calls in GroupComparison.openNext (page). React renders both at once, whichever comes first.
