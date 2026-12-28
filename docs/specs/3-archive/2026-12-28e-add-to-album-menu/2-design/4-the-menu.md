---
created: 2026-12-28
updated: 2026-12-28
---

# The Menu

## Table of Contents

1. [Opening It](#opening-it)
2. [A Dialog That Holds The Keys](#a-dialog-that-holds-the-keys)
3. [Closing It](#closing-it)
4. [What It Holds](#what-it-holds)
5. [Staying On Screen](#staying-on-screen)
6. [Where The Message Shows](#where-the-message-shows)
7. [The Other Specs](#the-other-specs)

The [wireframes](wireframes/1-index.md) show the menu over the grid.

## Opening It

PhotoCells passes contextmenu events from its list to useAlbumMenu (new).

- On any part of a photo's cell, the browser's menu is held back and AlbumMenu opens at the pointer. Between the cells, the browser's own shows.
- AlbumMenuTarget.build (new) picks the photos: every selected one if the photo is among them, else that photo alone. They are fixed at that moment.
- Neither the selection nor the focused photo changes. Closing the menu must change nothing, so usePhotoList's click handler, which moves the focus, is not used.
- The photos opened alone or side by side are drawn by other components, so they keep the browser's menu.

## A Dialog That Holds The Keys

AlbumMenu is a dialog element opened with showModal. The browser then keeps Tab inside it, puts the focus in the search bar, and closes it on Escape wherever the focus is.

useShortcuts listens on the window, and ignores keys only when typed in a field. With the focus on an album's button, X would cull photos behind the menu, and ? would open the shortcuts over it. So useModal (new) catches keydown on the window first, in the capture phase, and stops it there. Typing, Tab, Enter and Escape still work, being the browser's own actions. Headless Chrome confirmed this, with the focus in the search bar, on a button and on the menu itself. In happy-dom too, useShortcuts gets no key while this is in place, and gets them again after.

useShortcuts itself does not change. Its rule about fields no longer matters here, because Escape reaches the dialog without it.

## Closing It

- Escape: the browser fires the dialog's close event, and AlbumMenu calls onClose.
- A press outside: the mousedown event has the dialog itself as its target, because its content fills it. A click event would also fire after dragging from the search bar to the outside, and lose the text.
- Choosing an album, or making one: the menu closes at once, and the message follows when Immich answers.

A right-click on another photo closes the menu with its mousedown. The contextmenu event that follows opens it again there, as headless Chrome confirmed.

## What It Holds

From the top:

1. "Add 5 photos", as the heading.
2. The search bar, which shows "Find an album" while empty. It is a text field, not a search field, because in a search field Chrome uses the first Escape to clear the text.
3. The list, which scrolls: the top album, a line, then the others Z to A. While they are read it says "Reading albums". It says "No albums to show" when none match, and gives the reason when they cannot be read.
4. "New album", always there, at the foot.

"New album" replaces the search bar and the list with NewAlbumForm (new). Its field, "Name of the new album", has the focus and starts with the text from the search bar. "Create" is disabled while the name is blank, and Enter does the same as "Create".

A long album name is cut short, with the whole name as its title.

## Staying On Screen

The menu has one fixed size, whatever it lists, so it neither moves nor grows as albums arrive or the search narrows them. CSS alone then keeps it on screen, even if the window is resized. AlbumMenu sets --pointer-x and --pointer-y.

```css
.album-menu {
  --menu-width: 280px;
  --menu-height: min(420px, 100vh - 16px);
  position: fixed;
  inset: auto;
  top: max(8px, min(var(--pointer-y), 100vh - var(--menu-height) - 8px));
  left: max(8px, min(var(--pointer-x), 100vw - var(--menu-width) - 8px));
  width: var(--menu-width);
  height: var(--menu-height);
  max-height: none;
  margin: 0;
  padding: 0;
}
```

- The dialog's one child is a flex column that fills it and carries the padding. The list takes flex 1, min-height 0 and overflow-y auto.
- styles.css gives every dialog a padding of its own and dims the page behind it. The menu overrides both, and its backdrop is transparent, so the photos stay visible.
- Chrome holds a dialog to less than the window's height, which would cut the menu short in a low window. So the menu sets max-height to none.

## Where The Message Shows

GridConsole shows the page's message at the foot of the window, so it is in sight however far the grid is scrolled. This is why the build waits for the grid console: today's message sits above the photos, and an add from deep in the grid would seem to do nothing.

## The Other Specs

### The Grid Console

It has merged, month headings and favourites included. Its [interfaces](../../../3-archive/2026-12-28c-grid-console/2-design/interfaces/1-index.md) show what they changed.

- Month headings are rows in the grid's list. A right-click on a heading is not on a photo, so the browser's menu shows.
- Favourites have a service in ApiServices, a route and a line in buildRoutes in src/main.ts. This change adds its own beside them.

### Weekly Picks

[Weekly picks](../../../3-archive/2026-12-28d-screenshot-picks/2-design/2-design.md) also adds services, routes and a log line, and is being built at the same time, on a branch of its own. Either can merge first. The second one has to make room for a line more in buildRoutes in src/main.ts, which has a limit of 20.
