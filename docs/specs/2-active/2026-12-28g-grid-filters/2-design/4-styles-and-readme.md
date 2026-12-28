---
created: 2026-12-28
updated: 2026-12-28
---

# Styles And README Text: Grid Filters

## Styles

In src/page/styles.css:

- The .mark-filter rules go, at lines 213, 221 and 226 to 233. The .tolerance rules that share two of them stay.
- .view-block (new) is a wrapping row that takes the section's full width, with the 8px gap the section has now.
- A .view-block after another gets a 16px top margin. With the section's own gap, blocks stand 24px apart, against 8px within one and 48px between sections.
- Each dropdown in a .view-block takes a full line.

## README Text

- The table of shortcuts loses its R row, at line 98.
- Line 227 becomes these two bullets:

> - "All", "Unpicked", "Culled", "Picked", "Starred" and "Starred or Picked" choose which photos show. Starred photos are your favourites in Immich. Unpicked includes the culled.
> - "Landscape" and "Portrait" show only photos of that shape. A square photo shows only under "All orientations".

- After line 224, on what keeps to the year, comes this bullet:

> - Neither keeps to the other filters. When they hide some of the unpicked, "Delete the unpicked" says how many.

- In line 236, "To check them first, choose "Unpicked"." becomes:

> To check them first, choose "Unpicked" and "All orientations".
