---
created: 2026-12-28
updated: 2026-12-28
---

# How It Works

What happens between moving the slider and seeing the grid at its new size. The types are in [2-interfaces.md](2-interfaces.md).

## The List Carries Its Cell Height

GridScreen.measure already reads the columns off the list, after React has written the new styles. It reads --cell-height the same way. Its four callers then need no size passed to them, and cannot hold one that differs from what is on screen.

GridRows.equals must compare the cell height. Without it, a step that keeps the number of columns would leave the old rows drawn.

## Keeping the Place

A new size changes the rows, so useDrawnPhotos draws the new ones and GridScroller settles, as for a new number of columns. It holds the focused photo if that was wholly in view, and otherwise the first photo in sight.

That first photo can be partly above the window. GridScroller.getScrollToHeld keeps its top at the same offset, which was enough while every cell had one height. When cells shrink, the whole photo could end up above the window. So GridScroller also remembers the cell height it last saw:

- When the held photo's offset is negative, it is scaled by the new cell height over the old. The same share of the cell then stays in sight.
- An offset of 0 or more is kept, as today.
- The early return for a photo that has not moved applies only while the cell height is unchanged. A photo in the first row keeps its top at any size, but may still have shrunk out of sight.

## Choosing the Picture

ThumbnailSize.getImageSize (new) decides once for the whole grid. It returns the preview when the size is above the lowest and the box height, times the screen's pixel ratio, passes 250. Immich's default thumbnail is 250 px on its shorter side, and no photo in the box has a shorter side longer than the box is high. So a stretched thumbnail never shows above the lowest setting.

Cells redraw only when that answer changes, since AlbumCell is memoised and takes the answer, not the size.

## Showing the Preview

- CellImage (new) stacks the preview over the thumbnail, hidden until it has loaded. A preview that fails stays hidden.
- The preview has an empty alt, since the thumbnail already names the photo.
- It loads lazily and at low priority, so that thumbnails come first.
- It has draggable off, as the thumbnail does. It takes the press at larger sizes, and a press that moves slightly would otherwise start a drag and lose the click.
- Both pictures stop loading when their cell goes, as the thumbnail does today.

## Giving the Keyboard Back

SizeSlider (new) listens for one pointerup on the window after each pointerdown, then gives up the focus. A drag often ends off the slider, where the slider's own events would miss it. In headless Chrome on 2026-12-28, a drag released 290 px below the slider kept its value and gave up the focus.

The keyboard sends no pointerdown, so a slider moved with the arrow keys keeps the focus.

SizeSlider also stops its arrow keys from reaching the window. The grid's shortcuts ignore every input today, but the active spec 2026-12-28h-crop-and-straighten changes useShortcuts to act on keys pressed in a slider. The arrows would then move the grid's focus in place of this slider. Every other key passes on.
