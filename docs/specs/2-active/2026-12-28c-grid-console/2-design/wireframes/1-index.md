---
created: 2026-12-28
updated: 2026-12-28
---

# Wireframes

The layout, labels and order of the controls, with made-up photos. Where a picture and [5-controls.md](../5-controls.md) differ, the text wins. Sizes, spacing and exact colours are the builder's, within its styles.

- Outlined buttons change the view, plan, undo or move around. A green outline is one that is pressed.
- They were drawn before archiving at once, D9 in [archiving and undo](../../1-requirements/decisions/7-archiving-and-undo.md). "Archive the marked" has gone, one open photo has Act and Undo too, Act is named Commit, and the console starts with Metadata, has Open and Compare in Plan, and has no lines between its sections.
- Blue buttons archive, and orange ones delete.
- A star button on a photo is filled for a favourite.
- A dashed outline is a disabled button.

## The Album Grid

Grouped by month, with three photos selected across a month's end. The console stays in place while the photos scroll.

![The album grid by month, with the console on the right](2-album-grid.svg)

## Side By Side

A group of eight with three culled, which leaves five in view. The first is picked and has the focus.

![Side by side, with Plan, Act and Undo](3-side-by-side.svg)

## One Photo

Plan is the only section, and the photo has no buttons of its own.

![One photo, with Plan alone](4-one-photo.svg)

## The Shortcuts Pane

Opened with ? over the grid. The other views show the same pane with their own keys.

![The shortcuts pane over the grid](5-shortcuts-pane.svg)
