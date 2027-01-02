---
created: 2027-01-02
updated: 2027-01-02
---

# Build Test Coverage: Ungrouped

Coverage is strong: every scenario in the test plan has a test. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A heading with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Page["UngroupedPage, GroupEditor, GroupingNotice and their hooks [Posting, new]<br/>Responsibility: select photos, name groups, report each change"]
    Grid["GridScreen, PhotoMenuTarget [Shared]<br/>Responsibility: keep the focus clear of the toolbar, know the photo clicked"]
    Routes["GroupingRoutes, AlbumPhotoRoutes, TaggingProblem [Posting, new]<br/>Responsibility: answer each change, and give pictures"]
    Server["PostingServer [Posting]<br/>Responsibility: turn errors into answers"]
    View["PostsViewReader [Posting]<br/>Responsibility: gather what the page shows, now with loose photos"]
    Changer["GroupChanger, GroupingChecker [Posting, new]<br/>Responsibility: check a change, then make it"]
    Importer["AlbumImporter, GroupRefresher [Posting, new in part]<br/>Responsibility: read and save the album, one import at a time"]
    Stores["PostRepository, AlbumPhotoRepository, LoosePhotoReader [Posting, new in part]<br/>Responsibility: keep titles and photos, tell which are loose"]
    Reader["GroupReader, AlbumSorter, GroupTagger [Posting, new in part]<br/>Responsibility: read the album, and change its tags"]
    Tagger["PhotoTagger, TagChange, TagRepository [Shared, new in part]<br/>Responsibility: tag photos, and tell which changed"]
    Rules["TagPattern, TitleSlug [Posting, new in part]<br/>Responsibility: make a slug and a tag from a title"]
    Factory["PostServicesFactory [Posting]<br/>Responsibility: build the services"]

    Page --> Routes
    Page --> Grid
    Page --> Rules
    Server --> Routes
    Routes --> Changer
    Routes --> View
    Routes --> Stores
    View --> Stores
    Changer --> Importer
    Changer --> Stores
    Changer --> Rules
    Changer --> Reader
    Importer --> Reader
    Importer --> Stores
    Reader --> Tagger
    Factory --> Changer
    Factory --> Importer
```

Arrows: uses-relationship (client to supplier).

## Tagging And Rules

### PhotoTagger, TagChange.merge, TagRepository, GroupTagger, TitleSlug.build and TagPattern

```text
[y] changed, refused, and already as asked, for tagging and untagging
[y] a photo in two changes is listed once
[y] the tag alone, or with those below it; a tag Immich no longer has; tagging fails
[y] accents, other scripts, emoji, a title that leaves nothing; month in two digits; a tag that fits, lies below one, or has no title
```

## Reading, Keeping And Changing

### GroupReader.readGroups, AlbumImporter and GroupRefresher

```text
[y] every photo, no video; no album chosen; Immich fails -> all is kept
[y] change works, fails, or fails otherwise; album not read; both fail
[y] an import waits for another, and so does a change
```

### PostRepository.savePost, AlbumPhotoRepository, LoosePhotoReader, PostingSchema.migrate, GroupingChecker and GroupChanger

```text
[y] new tag, tag used before, no title, renamed tag; a database at version 3
[y] photos replaced, found or not; loose, in a group, or no longer in one
[y] each refusal of the design's table, and that nothing is then saved or tagged
[y] the four changes, each with its tag and photos
```

## Server

### GroupingRoutes, TaggingProblem.describe, AlbumPhotoRoutes, PostingServer.handle and PostServicesFactory.build

```text
[y] each route, a body without a field, every sentence, every line logged
[n] a refused photo that the album no longer holds -> named by its ID
[y] the picture, an edited one, a photo not held, a browser that no longer waits
[y] a group made through the server, down to the calls to Immich
[n] one AlbumImporter for refreshing and changing
```

Gaps: with two importers a slow refresh could write over a later grouping, and every test would pass.

## Page

### UngroupedPage, LoosePhotos, useUngroupedGrid, GroupingMenu and LargePhoto

```text
[y] no album, no photo, the range, the keys, controls off during a change or a refresh
[y] photos leave, come back selected, and the focus moves on
[y] the menu's order, its photos, a refusal; the large view at both ends and with no picture
[n] typing in the dialog redraws no cell
```

Gaps: without the memo in LoosePhotoCell, or the one around GridListing.build (Shared), a large album would only be slower.

### GroupDialog, GroupNameHint, useGroupName, useGrouping, LatestChange and GroupingNotice

```text
[y] each line of the design's table, the newest photo's month, closed before the answer
[n] trying again after a refusal -> the message goes while it works
[y] made, added, taken out, undone, refused, closed, and on another page
[n] a refusal after a change with no "Undo" -> the line on that change goes
```

### GroupEditor, GroupPhotos, useGroupPhotos and PageBar

```text
[y] one photo, a range, U while typing, reordering, the last photo, the title, the count, the current page
```
