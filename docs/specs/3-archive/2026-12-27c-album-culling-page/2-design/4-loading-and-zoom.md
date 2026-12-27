---
created: 2026-12-27
updated: 2026-12-27
---

# Loading, Memory And Zoom

How a group of any size opens at full size without exhausting memory, and how its photos zoom together.

## Loading And Memory

### What A Real Library Holds

Groups at the default gap of 10 seconds vary widely in size:

- Most groups are small, and total well under 100 megapixels.
- A few pass 400 megapixels. A group of 60 photos can total 1,700 megapixels, about 7 GB if every photo were opened at once.

### How Photos Load

1. Every shown photo gets Immich's preview straight away, as a plain image.
2. FullSizeLoader.open downloads the full-size files, 4 at a time, in the order shown. A browser allows 6 connections to one server, so 2 stay free for previews and picks.
3. Each downloaded file is kept compressed while the group is open, hidden photos included, so showing one again needs no download.
4. Files are opened 2 at a time. Opening a 52 megapixel photo briefly needs 210 MB even when a smaller copy is kept.
5. A file that fails to download leaves its photo on the preview, labelled "Full size failed to load". Reopening the group tries again.

### How Much Stays In Memory

- The full-size pixel budget is 400 megapixels, 1.6 GB, shared by the photos in view.
- FULL_SIZE_MEMORY_GB in .env changes it, at 4 bytes a pixel, so the default of 1.6 is the 400 megapixels. It covers full-size pixels only, not the half-size copies or the kept files. The server refuses to start when the value is not a positive number.
- The budget reaches the page in AlbumContents, which the page always has before a group opens.
- A group within the budget keeps every photo at its true size. That is all but a handful of groups.
- Above it, PixelBudget.allocate shares the budget evenly. A photo smaller than its share keeps its true size, and passes what is left to the others.
- In a group of 60, each photo averages 6.7 megapixels, several times a preview's detail.
- A photo opened below its true size is labelled "Reduced detail", with the hint "Hide some photos to see the rest sharper" when the pointer rests on it, since a tile in a large group has no room for both. Without the label, the user could reject a photo as soft when the page shrank it.
- Hiding a photo releases its pixels. The remaining photos are opened again from their kept files when their share grows by a quarter or more, or reaches true size.
- Showing a photo again shrinks the shares. Photos over their new share are released before any other is opened, so the budget holds throughout.
- Leaving the group stops its downloads and releases every file and pixel. No past group stays in memory.

Each photo also keeps a half-size copy, which adds at most 100 megapixels to the budget. Zoom explains why.

## Which Version Is Drawn

A tile draws the smallest version with at least as many pixels across as the screen needs: preview, then half size, then full size. Until the wanted version is ready it draws the best one it has.

This is about judging sharpness. The browser shrinks a plain image cleanly, but shrinks a canvas by skipping pixels. In a test with fine stripes, a canvas at a tenth of its size lost them entirely, while the same picture as an image kept its average tone. Halving first keeps the shrink near two times or less.

## How Zoom Stays In Step

- One Viewport serves the whole group: a zoom, and an offset from each photo's centre. Zoom 1 shows every photo whole.
- Both are measured in long edges, the longer side of a photo. An offset of 0.25 moves every photo by a quarter of its own long edge.
- Every photo is drawn with the same long edge on screen, PhotoPlacement.getBaseLongEdge times the zoom. The base is the longest that still fits every shown photo whole in its tile.
- Two copies of a scene at 12 and 24 megapixels therefore show the same area at the same size.
- Portrait and landscape shots from one camera show their subject at the same size, and move the same distance. A photo cropped or framed differently drifts, since the page does not match content.
- The offset stops at half a long edge, and the most zoom draws the largest photo at two screen pixels per photo pixel. Neither limit differs between photos, so no photo stops before the others.

The wheel zooms around the pointer, and dragging moves. TileGrid.getColumnCount picks the column count that gives the largest base, ignoring the two fixed caption rows under each photo. Hiding or ungrouping a photo lays the grid out again.

## Drawing Without Redrawing

Zooming does not go through React state. The hook useViewport holds the Viewport in a ref, and once per frame writes a CSS transform to each photo's layers. React renders only when photos are picked, hidden, ungrouped or loaded.

Tested on an Apple silicon Mac on 2026-12-27, in headless Chromium at twice pixel density, with made-up JPEGs opened to a total of 400 megapixels:

| 60 photos                       | Frame time while moving     | Page memory           |
|---------------------------------|-----------------------------|-----------------------|
| Canvas moved by CSS transform   | 16.7 ms median, 16.8 ms max | 2.4 GB, plus 0.8 GPU  |
| Canvas redrawn each frame       | Did not finish in 20 s      | 3.0 GB, plus 1.5 GPU  |

Measured again with the finished page on 2026-12-27, in headless Google Chrome at twice pixel density, on a group of about 60 photos:

- Zooming and dragging took 16.7 ms a frame at the median and under 19 ms at the 95th percentile. The slowest was one frame of 117 ms, while zooming in to the full-size layer.
- The first photo sharpened after about 1 second and all 60 after 11.4 seconds, downloads included.
- The tab held about 3 GB once open, and about 6.5 GB when zoomed in far enough to draw every full-size layer: 3.5 GB for the page, and 3 GB for the graphics process, which keeps its own copy.

In the first test, with made-up photos:

- Opening all 60 took 7.4 seconds, 2 at a time, on top of the download.
- Twelve 24 megapixel photos at true size opened in 0.5 seconds and moved as smoothly.
- It held no half-size copies, which add up to a quarter.

## Opening A File

PhotoDecoder.decode calls createImageBitmap, which applies the photo's rotation flag. It shrinks the photo when its share is below true size, never enlarges it, and makes the half-size copy. Then it hands each to its own canvas through a bitmaprenderer context. That moves the pixels rather than copying them. DecodedPhoto.release sets both canvases to zero size, which frees the memory without waiting for the browser.

A photo that opens narrower than the size asked for came back as a preview, as DNG files do. It is labelled "Preview size only", never "Reduced detail", since hiding other photos cannot sharpen it.
