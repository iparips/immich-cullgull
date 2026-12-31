---
created: 2026-12-29
updated: 2026-12-31
---

# Design Review Notes

## Design Review

2026-12-29. Verdict: not ready, with 13 findings. All are fixed, the last on 2026-12-31 when the user settled D2. The changes D2 brought have had no review of their own.

### Des-1: Two models broke the lint rule on parameters [fixed]

CameraDetails and FoundPhoto took seven, and ESLint allows four.

Fixed: both are interfaces. GroupRefresher takes its stores as one object, so that sub-spec 3 can add to it.

### Des-2: Commit 5 would fail fallow [fixed]

A stub showed PostsView as an unused type.

Fixed: PostsView comes in commit 6.

### Des-3: A fake did not cover the method called [fixed]

aFakeSearcher fakes AssetSearcher.findPhotos, and GroupReader calls AssetSearcher.findAssets.

Fixed: those tests use a real AssetSearcher over aFakeSender.

### Des-4: A tag outside Latin-1 broke every picture of its group [fixed]

Bun and Node both refuse such a header.

Fixed: PhotoFileName.build keeps plain characters only.

### Des-5: The page could not learn why a picture failed [fixed]

A browser gives no reason when a picture does not load.

Fixed: PostsApi.readPhotoFailure asks again and gives the message.

### Des-6: Loading the page does need Immich [fixed]

The list of albums comes from it.

Fixed: the design says so, and the saved groups show when the list fails.

### Des-7: A source line range was wrong [fixed]

AssetSearcher.findPhotos is not at the lines named.

Fixed: the range is corrected, with the type it also changes.

### Des-8: Several messages had no wording [fixed]

The builder would have made them up.

Fixed: 1-design.md and 2-photos-and-text.md hold them.

### Des-9: Small gaps in the interfaces and tests [fixed]

Among them a missing thumbhash, the first save to a missing folder, and one tag ID on two groups.

Fixed: each has a rule and a test.

### Des-10: The legend described controls the pictures lack [fixed]

No picture had a blue or a disabled button.

Fixed: the legend fits the pictures, and "Refresh" is drawn disabled before an album is chosen.

### Des-11: The What Is Kept text was unclear [fixed]

It described the row in place of giving it.

Fixed: both rows are written out.

### Des-12: Classes were named without their system [fixed]

The first mention in several files had none.

Fixed: the first mention in each file carries it.

### Des-13: A photo with a tag and its parent tag departs from the requirements [fixed]

The requirements stop any photo with two post/ tags. The design lets this one go out under the inner tag.

Fixed: D2 in 4-decisions.md gives tags a fixed shape, and the requirements now say the same.
