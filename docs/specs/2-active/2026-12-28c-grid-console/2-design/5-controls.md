---
created: 2026-12-28
updated: 2026-12-28
---

# The Console, The Top Menu And The Keys

The [wireframes](wireframes/1-index.md) show all of this.

## Table of Contents

1. [The Grid's Console](#the-grids-console)
2. [Each Kind Looks Like Itself](#each-kind-looks-like-itself)
3. [The Top Menu](#the-top-menu)
4. [What Enter Opens In The Grid](#what-enter-opens-in-the-grid)
5. [Enter After A Click](#enter-after-a-click)
6. [The Shortcuts Pane](#the-shortcuts-pane)
7. [Styles](#styles)

## The Grid's Console

The list and the console sit side by side. The console is sticky at the top of the window, 250px wide and as tall as the window, with its own scrollbar beyond that. The window still scrolls the photos.

The console starts beside the album's header, not below it. Below it, the console's foot would hang under the end of the window at the top of the page, and hide the message there.

From the top:

1. Metadata: counts of photos, picks and groups, then "Shortcuts (?)". In every view it looks like a link, so that it draws less attention than the other controls.
2. View: year, order, "All", "Unpicked (R)", "Picked" and "Culled" in two rows of two, "Group by month", "Auto group (A)" with its tolerance.
3. Plan: "Open (Enter)", or "Compare the 3 selected (Enter)", then "Compare group 2". Below a small gap, "Pick the 3 selected", "Cull the 3 selected (X)", "Unpick the 3 selected".
4. Commit: "Delete the 7 culled (Shift+X)", "Archive the 3 selected (Shift+A)", "Delete the 280 unpicked".
5. Undo: "Undo delete of 5 (Z)", then the session's message. Both stick to the foot of the console, which scrolls behind them.

- The message sits there because the grid can now show far down the page, where one above the photos is out of sight.
- The filter and the month switch are buttons, not a select and a checkbox. useShortcuts ignores every key while a field has the focus, so R or Enter would do nothing after a click on one.
- "Open" is today's "View" button, and "Open group 2" the one-photo menu's "View group 2". The old names would clash with the View section.
- With no groups, "Compare group" is there without a number, disabled.
- "(X)" shows only with several selected, since with one X acts on the focused photo.
- Under the button "Auto group (A)", one line reads "Auto group tolerance (sec)" with the field at its end. A tooltip says that it is the longest pause between one photo and the next.

## Each Kind Looks Like Itself

ControlSection (new) draws every section in every view: a heading with the kind's name, then its buttons.

- Plan: outlined buttons, as all are today.
- Commit: filled with the accent colour, and those that delete with the warning colour.
- In a menu, a line comes before every section. In the console, space alone parts the sections.
- A disabled button keeps its place. It drops the number from its label when that is zero: "Delete the culled".

Each Commit button has the reason it is disabled as its title. One line under the section shows the first reason among the delete buttons that do have photos to move, such as "Saving marks" or "Pick a photo to keep first". Archiving only ever waits a moment, so its reasons would flicker. Today each button shows its own, which would repeat it four times.

## The Top Menu

Moving around comes first, then the sections, in one wrapping row.

| View         | Moving around                                                | Sections              |
|--------------|--------------------------------------------------------------|-----------------------|
| One photo    | Back, Previous, Next, position, Open group, Shortcuts        | Plan, Commit, Undo    |
| Side by side | Back, "6 photos, 2 culled", Next group, Shortcuts            | Plan, Commit, Undo    |

- Plan is PhotoPlanSection (new) in both: Pick (P), Cull (X) and Favourite (F). Each shows pressed when it holds for the photo.
- Side by side it also has "Ungroup (U)" or "Take out (U)". With no photo left in view, all are disabled.
- In the view of one photo, PhotoTile no longer shows its own buttons, only the star of a favourite.
- Side by side, each photo has a star button after Pick and Cull: ★ for a favourite, ☆ for any other. How it is saved is in [9-favourites.md](interfaces/9-favourites.md).
- Archive (Shift+A) is in Commit. It takes the open photo or the one with the focus, and each photo side by side has the button too.
- Shift+D presses "Delete the 5 unpicked (Shift+D)", and Shift+X "Delete the 2 culled (Shift+X)". Shift+X does the same in the grid, for the whole album.

## What Enter Opens In The Grid

GridOpener (new) holds the rule, and the console reads the label from it. In order:

1. Photos are selected: those photos, one alone or several side by side.
2. A group is selected: that group.
3. There are groups: the group holding the focused photo, else the first group that starts after it, else the first group.
4. Otherwise: the focused photo.

CullState.findGroupToOpen covers 2 and 3. "After" goes by the album's order, so a group hidden by the year can be the one, and the button names it.

## Enter After A Click

useShortcuts leaves Enter and Space to a button that has the focus. That stays, for people who move by Tab.

A click with the mouse is different: the button keeps the focus, and the next Enter presses it again. With F gone, "Auto group (A)" and then Enter would no longer open anything. So a button clicked with the mouse gives up the focus.

useBlurOnClick (new) listens for clicks on the window. A mouse click has a detail of 1 or more, and one made with a key has 0. happy-dom keeps that number, so it can be tested.

## The Shortcuts Pane

Shortcut (new) holds a label and the keys that do it, with what each key does. Views build a list of them, and useShortcuts takes that list for its keys. ShortcutsPane (new) draws the same list. A key without a line in the pane cannot be written.

- useShortcuts adds ? itself, so every view has it, and holds whether the pane is open.
- While it is open, ? and Escape close it, and the view's other keys do nothing. The page does not scroll on them either.
- When the browser closes the dialog itself, the pane's state follows. It is not toggled twice.
- The pane is a dialog element opened with showModal, so the buttons behind it cannot be reached. happy-dom supports it.
- KeyNames (new) turns names into signs: "ArrowLeft" shows as ←, and " " as Space. "=" is left out, being + without Shift. Digits come last on a line, since an object lists its number keys first.
- A key that does nothing in the view's present state is in neither. Examples are P in an empty grid, N beside photos compared without a group, and Enter on a photo in no group.

The labels, in the order shown, are in [the README's table](7-readme-text.md).

## Styles

In src/page/styles.css:

- .album, while it holds .grid-layout: a CSS grid with a column for the photos and one of 250px for the console. .grid-layout (new) is display contents, so that the list and the console are its items.
- .console (new): position sticky, top 0, height 100vh, overflow-y auto, over both rows of its column. Its foot, .console-foot, is sticky at the bottom with Undo and the message.
- .cell takes height var(--cell-height), and .month-heading takes var(--heading-height) and grid-column 1 / -1. Both variables are set by PhotoCells, in place of gridAutoRows.
- .control-section (new), with the colours of 5-controls.md by data-kind and .delete.
- .toolbar stays for the other two views, and loses position sticky and its rules for the gap field.
