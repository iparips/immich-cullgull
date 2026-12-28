---
created: 2026-12-28
updated: 2026-12-28
---

# The Card's List

CardAlbums (new) replaces OtherAlbums on the cards of the grid alone. OtherAlbums keeps its one line in the other views.

## What A Card Shows

| Other albums      | Room              | Card shows                                                        |
|-------------------|-------------------|-------------------------------------------------------------------|
| Not read yet      | Any               | "Checking other albums"                                           |
| None              | Any               | Nothing                                                           |
| One               | Any               | "Also in Beach", wrapping, with an ellipsis on the last line      |
| Several           | One line          | "In 8 other albums"                                               |
| Several, all fit  | Two or more lines | "Also in: - Camera", then "- Other longer name", one on each line |
| Several, not all  | Two or more lines | The same, with "and 5 more" as the last line                      |
| Several, all long | Two lines         | "In 8 other albums", since "Also in:" and "and 8 more" name none  |

- The names run from Z to A, sorted as AlbumSorter does. Of these, the first that fits whole beside "Also in: - " goes there, and leaves the list below.
- When none fits there, the first line is "Also in:" alone.
- A name too long for its own line ends in an ellipsis. The whole list is in the title that shows on hover.

## How The Lines Are Fitted

1. The card becomes a flex column. The list takes the height left over, so its size never depends on its text and measuring cannot loop.
2. useCardRoom (new) reads that height and width before the browser paints, then again whenever a ResizeObserver reports a change. The Group label and a resized window both cause one. CardAlbums always draws the measured box, empty or not, since the albums usually arrive after the card is drawn.
3. The number of lines is the height divided by CardLines.LINE_HEIGHT (new), 17 pixels, rounded down, and at least one. The view sets the same number as the list's line height.
4. TextMeasurer (new) measures "Also in: - " with a name, using a canvas and the list's own font. The text must be one pixel narrower than the list, since the browser rounds the width it gives.
5. CardLines.build (new) turns the names, the number of lines and the width test into the lines to draw. It is pure, so its rules are tested without layout.

useCardRoom keeps the same object when nothing changed, so a card is not drawn twice for the observer's first report.

AlbumCell is a memo, so an untouched photo must keep its very same array of albums. AlbumChange.applyTo (new) sees to that. The sorting happens inside CardAlbums, not before it.

## What Was Measured

A throwaway page with this repo's styles ran the same rules in headless Chrome on 2026-12-28. Every card stayed 304 pixels high, and no list spilled out of its card.

| Labels on the card                            | Lines at 190 px | Lines at 215 px | Lines at 260 px |
|-----------------------------------------------|-----------------|-----------------|-----------------|
| Pick, Cull                                    | 4               | 4               | 4               |
| Pick, Cull, Group 12                          | 2               | 4               | 4               |
| Pick, Cull, Group 12, star, Video, To archive | 1               | 2               | 2               |

With "Picked" and "Culled" as the labels, the middle row at 215 pixels drops to two lines, and the last to one. 190 pixels is the narrowest column the grid makes.

## Styles

- .cell becomes a flex column, and its children keep their height.
- .card-albums (new) takes the rest with flex: 1 1 0, min-height: 0 and overflow: hidden. It has the 4 pixel top margin and the warning colour of .other-albums.
- Each line has white-space: nowrap and an ellipsis. The sentence for one album uses -webkit-line-clamp, set to the number of lines, and overflow-wrap: anywhere.
