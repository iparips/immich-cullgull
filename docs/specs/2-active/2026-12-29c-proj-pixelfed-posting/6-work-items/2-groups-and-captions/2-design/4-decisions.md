---
created: 2026-12-29
updated: 2027-01-01
---

# Decisions: Groups, Captions and Prepared Photos

## D2: Can a photo tagged both post/2026 and post/2026/lisbon be published? [resolved 2026-12-31]

### Decision

Neither option: the tags get a fixed shape instead, cullgull/month/title, such as cullgull/2026-12/lisbon-trams. The user chose the cullgull/ prefix, one tag per publication group, and the year and month to keep titles apart.

- A post is always two levels below cullgull. The month alone, as in cullgull/2026-12, is never a post, so a parent keyword exported by Lightroom does no harm.
- A photo with a second title, or with a tag deeper than the title, stops its group.
- A photo with a month and no title belongs to no group, and the page says so.
- The month is only a namespace. Cullgull never reads it as a date, and the history holds the day of publishing.
- Whether a post was published stays in Cullgull's database, not in tags. A tag taken off by mistake could otherwise lead to a second post.

The user has since asked for the shape to be set in Settings, which [D4](../../4-settings/1-requirements/3-decisions.md) records. It makes the shape a pattern, cullgull/{year}-{month}/{title}, whose year is four digits and month 01 to 12. Until Settings is built, that pattern is fixed, and a tag that does not fit it is no group. The other rules above stand.

The problem and options below use the post/ prefix the specs had before.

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

Option 1: the inner tag says which post the photo is for, and no photo can go out twice.

## Assumptions

- Immich answers 404 for a preview it has not made yet. If it answers otherwise, the page shows that status in place of the reason.
- Immich writes an exposure as a fraction of whole numbers or a plain number. Any other form is left out of the file, and the post then shows no shutter speed.
- An empty tag that Immich deletes comes back under the same name. A tag that is both renamed and made again looks new, and its group starts with no caption.
- A picture that fails to show although the server gives it says "The picture did not load. Reload the page." The design named no message for that.
- While Immich is read, "Refresh" says "Refreshing", as "Connect" says "Connecting". A failed save starts with "Not saved."
- A photo in two groups has one prepared file. A copy saved from either page is named after the first group by name.
- Nobody renames a published tag to the name of an older group that was not published. Its photos would join the older group, which can be published.
