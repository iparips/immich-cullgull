---
created: 2026-12-28
updated: 2026-12-28
---

# Month Headings In A Grid That Draws Only Some Rows

## Table of Contents

1. [One Grid, With Sections](#one-grid-with-sections)
2. [What Is Drawn](#what-is-drawn)
3. [The Arrow Keys](#the-arrow-keys)
4. [Scrolling To A Photo That Is Not Drawn](#scrolling-to-a-photo-that-is-not-drawn)
5. [Turning Months On Or Off](#turning-months-on-or-off)
6. [No Toolbar Over The Photos](#no-toolbar-over-the-photos)
7. [Months And The Time Zone](#months-and-the-time-zone)

## One Grid, With Sections

The grid stays one CSS grid in one list. A heading is a list item that spans every column. GridRows learns where the months start, and still works out every position from numbers alone.

Heights in pixels, each followed by the 10px row gap:

| Part          | Height | With its gap |
|---------------|--------|--------------|
| Row of photos | 304    | 314          |
| Month heading | 48     | 58           |

- A section is one month: a heading, then as many rows as its photos need. Its last row may be short.
- A section's top is the sum of the sections above: 58, plus 314 for each row.
- Without months there is one section, starting at photo 0, with no heading. Every number is then the same as today.
- A photo's place is found in two steps: its section, the last one that starts at or before it, then its row within that section.
- A heading belongs to the first row of its month. A height that falls on a heading therefore finds that row, and drawing that row draws the heading.

The rows' heights now come from the cells and headings, not from grid-auto-rows, which can hold only one height. PhotoCells sets --cell-height and --heading-height from GridRows.

### Checked In Chrome

A throwaway page on 2026-12-28 drew 600 made-up photos in 10 months of 1 to 250 photos. It ran at three window widths, giving 2, 4 and 7 columns, with a sticky panel beside the grid. Every range drawn while scrolling placed each photo within half a pixel of GridRows, and the list kept its height. A brute-force layout of 300 random albums agreed with every formula here.

### Speed

Measured with 60,000 made-up photos over 241 months: finding the months takes 9 ms, building GridRows 0.003 ms, and 1,000 lookups 0.02 ms.

The months are found again only when the photos listed change. With no filter and no year, CullAlbum.getListedPhotos returns the same array after a mark, so a pick costs nothing extra. With a filter, a pick costs the 9 ms.

## What Is Drawn

DrawnPhotos keeps its start and end, both photo indexes at the ends of whole rows.

- heightAbove is the top of the first row drawn, or of its heading where it has one.
- end is the end of the last row, which may be short.
- heightBelow is unchanged: the last photo's top less that of the last one drawn.
- PhotoCells puts a heading before each photo that starts a month.

## The Arrow Keys

Left and right move one photo, across headings.

Up and down go to the row above or below, in the same column. Where that row is too short, they go to its last photo. The row may be in another month.

Example: 4 columns, March has 6 photos and April 5.

```text
March   0 1 2 3
        4 5
April   6 7 8 9
        10
```

- Down from 3 goes to 5, then to 7, then to 10.
- Up from 9 goes to 5, then to 1.
- Down from 10 and up from 1 stay put.

### No Remembered Column, And Who Finds The Row

The column is not remembered, so going through a short row can end further left. The same rule holds without months. There, down from the row above a short last row now reaches the last photo, where today it does nothing.

usePhotoList no longer counts the cells of the first row drawn for the grid, since that row can be short or a heading. It asks a function it is given, and useAlbumGrid answers from GridRows. The side-by-side view gives no function and keeps the count: its photos are all drawn, and only its last row can be short.

## Scrolling To A Photo That Is Not Drawn

This works as today, since GridRows gives a position for every photo, drawn or not. GridScroller scrolls the window to it, and the rows there are drawn before the browser paints.

One addition: scrolling up to a photo in the first row of a month also brings its heading into view. GridScroller passes the heading's height to GridScreen.getScrollTo, for a new focus only.

## Turning Months On Or Off

PhotoCells is not made afresh, so GridScroller holds the focused photo, or else the first row in sight, at its height. At the very top of the page the page does not move, and the first heading shows.

GridRows.equals compares the starts of the months, so that turning months on draws the rows again.

## No Toolbar Over The Photos

GridScreen drops its toolbar height, and no longer looks at the element before the list. Nothing covers the photos now, since the console sits beside them. This must land in the same commit as the console: until then the toolbar is still there.

GridScroller keeps its rule for the very top of the page, where it does not follow a grid that moves down. Only the comment changes: nothing above the grid grows any more, but an album's name can still wrap when the window narrows.

## Months And The Time Zone

GridListing (new) groups neighbouring photos whose local year and month match, as PhotoSorter.getYear does for the year. The label is always in English, "March 2024", like the rest of the page. Photos are always in order of time, so each month is one run.
