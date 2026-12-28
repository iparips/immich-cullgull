---
created: 2026-12-28
updated: 2026-12-28
---

# Styles and User Guide

## Styles

In src/page/styles.css:

- .grid takes `repeat(auto-fill, minmax(min(100%, var(--column-width)), 1fr))`, so a window narrower than one column does not scroll sideways. Its comment names the two new properties.
- .cell-image (new) is positioned relative, var(--image-height) tall. It takes over the height in `.cell img`, whose pictures now fill it, with the preview placed over the thumbnail.
- `.cell.culled img` becomes `.cell.culled .cell-image`. Fading each picture alone would let the thumbnail show through the preview.
- .thumbnail-size (new) stacks the label over the slider, both the full width of the console. The slider has no padding.

## User Guide

In docs/user/3-finding-photos.md, after the "Group by month" bullet under "Filters and Order":

> - "Thumbnail size" enlarges the photos. The size stays the same in every album, and after a reload.

In docs/user/8-settings-and-saved-data.md, as a second paragraph under "Kept in the Browser":

> The size chosen with "Thumbnail size" is kept too, once for all albums. Clearing the same data sets it back to the smallest.
