---
created: 2026-12-28
updated: 2026-12-28
---

# Review: Thumbnail Size Requirements

## Requirements Review

2026-12-28. The reviewer said not ready, with four findings that needed no user decision. Ready now that all four are fixed.

### Req-1: The README no longer describes the View controls [fixed]

AGENTS.md now sends feature behaviour to docs/user. The View controls are in docs/user/3-finding-photos.md, and what the browser keeps is in docs/user/8-settings-and-saved-data.md.

Fixed: In Scope names both pages in place of the README.

### Req-2: Two sharpness bullets clashed at the lowest setting [fixed]

On a high-density screen even the lowest setting draws some photos larger than a thumbnail fills sharply. One bullet then asked for a preview, and another for thumbnails only.

Fixed: previews load only above the lowest setting, as D1's chosen option says.

### Req-3: The Motivation misdescribed how photos are drawn [fixed]

It said every photo is 160 pixels tall. In src/page/styles.css that is the height of the box a photo is fitted into, and a landscape photo is often limited by its column's width instead.

Fixed: the Motivation describes the box, and the slider enlarges it in both directions.

### Req-4: References were wrong on the arrow keys and missed a file [fixed]

GridRows.findInNextRow uses the column count, not the cell height. No entry named src/page/views/grid/album-cell.tsx, which chooses the picture.

Fixed: the entry for grid-rows.ts names scroll positions only, and album-cell.tsx is listed.
