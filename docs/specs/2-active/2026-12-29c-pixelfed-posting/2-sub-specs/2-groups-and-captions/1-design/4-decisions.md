---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: Groups, Captions and Prepared Photos

## D2: Can a photo tagged both post/2026 and post/2026/lisbon be published? [open, blocking]

Blocks this sub-spec's build. It changes how the groups are read from Immich. The first sub-spec does not depend on it.

### Problem

Immich tags can sit inside one another. When Cullgull asks for the photos tagged post/2026, Immich answers with those tagged post/2026/lisbon as well, and does not say which tag each photo carries. The requirements say a photo with two post/ tags stops its group from being published.

Scenario: a photo carries both tags, because Lightroom exported the parent keyword along with the child. The user opens the Posts page.

### Option 1: Count The Inner Tag Only

The photo shows in the 2026/lisbon group alone, which can be published. The 2026 group shows without it.

Pros
- Keywords nested in Lightroom work without tidying tags.
- A photo is still in one group only, so it cannot be posted twice through two tags.

Cons
- Someone who put both tags on by mistake is not told.

### Option 2: Stop Both Groups

The page says the photo is also tagged post/2026, and neither group can be published until one tag goes.

Pros
- It follows the requirements to the letter.

Cons
- Every photo in nested tags costs one more request to Immich on each refresh, to learn which tags it carries itself.
- Whoever exports parent keywords has to remove them from each photo.

### Recommendation

Option 1: the inner tag says which post the photo is for, and no photo can go out twice. The design is written this way.

## Assumptions

- Immich writes an exposure as a fraction of whole numbers or a plain number. Any other form is left out of the file, and the post then shows no shutter speed.
- An empty tag that Immich deletes comes back under the same name. A tag that is both renamed and made again looks new, and its group starts with no caption.
- Nobody renames a published tag to the name of an older group that was not published. Its photos would join the older group, which can be published.
