---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Thumbnail Size

## D1: What does the grid load when photos are drawn larger than Immich's thumbnails? [resolved 2026-12-28]

### Decision

Option 1. The user took the recommendation.

### Problem

The grid loads Immich's "thumbnail" picture, by default about 250 pixels on its shorter side. The page's next size up is the "preview", by default about 1440 pixels and many times the bytes.

Scenario: on a high-density laptop screen, you drag the slider until a landscape photo is 400 pixels tall. That photo needs 800 pixels of height to look sharp.

### Option 1: Load The Preview Once The Thumbnail Is Too Small

The thumbnail shows first, then the sharper preview replaces it. At the slider's lowest setting the grid loads only thumbnails, as before.

Pros
- Enlarging shows more detail, such as whether eyes are open.
- A preview already loaded opens faster in the view of one photo.

Cons
- Large sizes load many more bytes, so scrolling fast shows blurred photos for a moment.

### Option 2: Always Load The Thumbnail

The 250-pixel picture is stretched, and the photo looks soft.

Pros
- Scrolling loads no more than before, at any size.
- It is less to build.

Cons
- Enlarging shows no new detail, so checking focus still means opening the photo.

### Recommendation

Option 1: larger photos are of little use for culling if they are blurred.

## D2: Is the chosen size remembered? [resolved 2026-12-28]

### Decision

Option 1. The user: yes, in local storage.

### Problem

The page keeps the grid's filters in the address, and each album's groups in the browser. The slider's setting could go in either, or in neither.

Scenario: you enlarge the photos in one album, reload the page, then open another album.

### Option 1: Remember One Size In The Browser

Both the reload and the other album show the larger size.

Pros
- You set it once for your screen.

Cons
- An album that suits small photos needs the slider moved back.

### Option 2: Keep It In The Address, As With The Filters

The reload keeps the larger size. The other album, opened from the list, starts small.

Pros
- A bookmark brings back the size along with the filters.

Cons
- You set it again for every album.

### Option 3: Forget It

The reload and the other album both start small.

Pros
- Nothing is stored, so there is nothing to go out of date.

Cons
- You set it again after every reload.

### Recommendation

Option 1: the right size depends on your screen and eyes more than on the album.

## Assumptions

- The slider only enlarges, since the request was to increase the size. If smaller photos are wanted too, the labels no longer fit three lines in the narrower cells and need their own layout.
- The largest setting makes the box each photo is fitted into about three times as large each way, some 480 pixels tall in a column at least 570 wide. The user confirmed 480 for now on 2026-12-28. Immich's default preview, 1440 pixels on its shorter side, stays sharp up to 720 on a 2x screen, so there is room to raise it later by changing one number.
- The slider changes the album grid only. If the grid of weekly picks should follow it, that view needs the setting too.
- No shortcut key changes the size. If one is wanted, it joins the grid's list of shortcuts.
- Immich makes its pictures at its default sizes. A server set to larger thumbnails would load previews before it needs them, and one set to smaller thumbnails would show blurred photos for part of the slider's range.
