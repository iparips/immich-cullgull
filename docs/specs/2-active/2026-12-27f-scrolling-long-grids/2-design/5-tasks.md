---
created: 2026-12-28
updated: 2026-12-28
---

# Long Grid Build Order

Each step is one commit that leaves the tests green. fallow fails code that nothing uses, so each step brings its own callers.

1. One height for every cell. GridRows (new) with CELL_HEIGHT and GAP alone, set by PhotoCells, plus the names on one line and their CSS. The grid still draws in steps. Its tests are the title ones, and the row height in grid-drawing.test.tsx.
2. Draw the rows near the screen. The rest of GridRows, the other four files under drawing (new), the scrolling CSS, and useAlbumGrid returning photoIds. use-growing-count.ts and use-scroll-into-view.ts go, and the README changes.

## Speeds To Match

Read on 2026-12-28 from a throwaway build in headless Chrome, with 40,000 made-up photos. Times run to the next paint, so 17 ms is one frame. With an arrow key held for 60 rows, the slowest took 29 ms.

| Check                                                  | Today, all drawn | Throwaway build |
|--------------------------------------------------------|------------------|-----------------|
| Move to the next photo                                 | 59 to 107 ms     | 17 ms at most   |
| Move a row                                             | 100 to 241 ms    | 17 ms at most   |
| Pick                                                   | 146 to 187 ms    | 17 ms at most   |
| Select                                                 | 86 to 103 ms     | 17 ms at most   |
| Go back to a photo far down                            | -                | 18 ms           |
| Photos shown after a drag, each thumbnail taking 60 ms | -                | 0.4 s           |
| Frames with a gap, scrolling 40 to 3,000px a frame     | -                | None of 240     |

The build itself matched these on the same day. A key took 24 ms at most, and going back took 17 to 35 ms. Photos showed 0.4 s after a drag through 100 screens. No frame of 240 had a gap when scrolled by script.

## Out Of Scope

Where an arrow key starts from. It is still the focused photo, however far away the user has scrolled.
