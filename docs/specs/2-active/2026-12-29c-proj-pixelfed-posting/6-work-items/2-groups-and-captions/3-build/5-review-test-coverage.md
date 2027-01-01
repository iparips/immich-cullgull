---
created: 2027-01-01
updated: 2027-01-01
---

# Build Test Coverage: Groups and Captions

Coverage is strong: every scenario in the test plan has a test. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A heading with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Factory["PostServicesFactory, PostingServerFactory [Posting, new in part]<br/>Responsibility: build the services and the server"]
    Routes["PostRoutes, PhotoRoutes, RequestTexts, PhotoFileName [Posting, new]<br/>Responsibility: answer the page and log each refresh"]
    View["PostsViewReader [Posting, new]<br/>Responsibility: gather what the page shows"]
    Refresher["GroupRefresher, LimitsRefresher [Posting, new]<br/>Responsibility: read the album and the limits again"]
    Reader["GroupReader, PostTagReader, AlbumSorter, FoundPhotoBuilder [Posting, new]<br/>Responsibility: find groups and strays in Immich"]
    Repos["PostRepository, FoundGroupWriter, AlbumChoiceRepository, AccountRepository [Posting, new in part]<br/>Responsibility: keep groups, text, album and limits"]
    Schema["PostingSchema [Posting]<br/>Responsibility: make the tables, now with migration 2"]
    Photos["PreparedPhotoReader, PhotoPreparer, PhotoRecipe, CameraExif, PreparedPhotoRepository [Posting, new]<br/>Responsibility: make and keep the file to send"]
    Rules["TagPattern, PostChecker, CharacterCount [Posting, new]<br/>Responsibility: know the tag's shape and what stops a group"]
    Page["App, GroupsPage, GroupPage and their hooks [Posting, new in part]<br/>Responsibility: show the groups and save the text"]
    Times["ZonedTimes [Posting, new]<br/>Responsibility: write each time with its zone"]
    Search["AssetSearcher.findAssets [Shared, new]<br/>Responsibility: search Immich, page by page"]

    Factory --> Routes
    Factory --> Schema
    Page --> Routes
    Page --> Rules
    Page --> Times
    Routes --> View
    Routes --> Refresher
    Routes --> Photos
    Routes --> Repos
    View --> Repos
    View --> Rules
    View --> Photos
    Refresher --> Reader
    Refresher --> Repos
    Reader --> Search
    Reader --> Rules
```

Arrows: uses-relationship (client to supplier).

## Reading And Keeping

### TagPattern, PostTagReader.readTags, GroupReader.readGroups and AssetSearcher.findAssets

```text
[y] tag fits, lies below one that fits, or neither; month 00 or 13
[y] photo in one group, two, or below a title; a stray, counted once under its deepest tag
[y] video counted, never a stray; a tag with nothing; photos in order, then by ID
[y] no thumbhash, edited, no camera details; four searches at a time
```

### PostRepository, FoundGroupWriter, AlbumChoiceRepository and PostingSchema.migrate

```text
[y] post found by name, else by ID, else added; known names first; a failure undoes all
[y] text kept when a photo or group leaves and returns; post or photo unknown -> refused
[y] empty database, or one at version 1
```

### GroupRefresher, LimitsRefresher.refresh and AccountRepository.saveLimits

```text
[y] chosen, read again, no album, Immich fails
[y] limits saved, not read, another error, no account, account changed meanwhile
```

## Preparing And Checking

### PhotoPreparer.prepare, CameraExif.build, PhotoRecipe.buildKey and the prepared files

```text
[y] P3 to sRGB, private details gone, upright, no EXIF, edited, 404, too large
[n] the qualities themselves: that it starts at 90, and tries 80 and 70
[y] exposure as a fraction, a number or other text; names that end in brackets
[n] an aperture or focal length of 0 -> left out
[y] on disk, or prepared and saved; two at a time; unused files deleted
[n] the file is written beside its name, then renamed
```

Gaps: each [n] line can change with every test passing. Tests see only that the file fits, and that the folder ends up right.

### PostChecker, CharacterCount and PostsViewReader

```text
[y] each problem, its singular, its order, and photos past the limit
[y] no account, no album, old limits, a key known or not, a photo of two groups
```

## Server And Page

### PostRoutes, PhotoRoutes, PhotoFileName and the two factories

```text
[y] each route, a body without text, the counts and the warning logged
[i] PostServicesFactory.build: the albums and the empty view, through the server
[n] PostServicesFactory.build: the folder of prepared files
```

Gaps: a wrong folder would show only in use. The builder's trial in Chrome wrote to it.

### App, the hooks, the group pages and ZonedTimes

```text
[y] address, typed text over a refresh, a failed refresh, a failed pick, controls off while reading
[y] save after a pause, on leaving, failed, tried again, and two at once
[y] every message of 7-pages.md, and from group to group
[n] a save that fails after its box has gone
[n] data-sent on a photo that will not go, which only dims it
```

Gaps: the first [n] is the open question in [4-review.md](4-review.md).
