---
created: 2026-12-28
updated: 2026-12-28
---

# Turn screenshots into a list of weekly picks

## Motivation

When someone mentions something interesting, the user often searches for it and takes a screenshot to refer to later. The screenshots end up in Immich among the photos. Getting them into the week's picks in Obsidian means opening each one and typing out what it shows.

A weekly pick here is a line of text about a thing worth remembering, such as a book, a film or a product. It is not the "pick" mark this page puts on photos to keep.

## In Scope

### Choosing The Screenshots

- The user selects one or more screenshots in the grid, in an album or the timeline, with the selection that is there now.
- A button sends the selected screenshots to be read. It says how many will go, and that they go to Mistral.
- Nothing is sent to Mistral until that button is pressed, and then only the selected images.

### Reading Them

- A model that understands images, called through Mistral's API, reads the text in each screenshot. Many are Google searches or sections of Guardian articles.
- It finds the most important thing the screenshot refers to, such as a book, a film, an author, or a workshop and its facilitator.
- It returns the name of that thing and a short summary. A web address is included only when the screenshot shows it in full, per D1 in [the decisions](decisions/1-index.md).
- The user leans towards a DeepSeek model. Mistral hosts one that takes images, DeepSeek V4.1 Flash 1214, so the page uses it unless .env names another.
- The page shows that it is working, and the user can cancel.
- When Mistral refuses or cannot be reached, the page says why. The selection stays, so the user can try again.

### The Weekly Picks Screen

- It shows the picks as a markdown list, ready to paste into the week's note in Obsidian.
- The list is a line holding the tag #picks, then one bullet per pick. A bullet is the name, a colon, the short summary, then in brackets the publication or site where the screenshot shows one. A full web address takes that place where there is one.
- Several screenshots of one thing give one pick, so there can be fewer picks than screenshots to archive.
- The list cannot be edited on the page, per D2. The user edits it in Obsidian.
- It shows the screenshots beside the list, so the user can check one against the other.
- Screenshots the model could make nothing of are pointed out. They are not archived and stay in the grid, per D3 in [the decisions](decisions/1-index.md).
- One button copies the list and archives the other screenshots in Immich. It says how many it will archive.
- It copies first. If copying fails, nothing is archived.
- If archiving fails, the page says so, and the list stays on screen.
- When both work, the page goes back to the grid and says how many it archived. The undo button there takes the archive back, as it does for any other.
- When no screenshot gives a pick, the page says so, and there is nothing to copy or archive.
- The user can go back to the grid without copying or archiving anything, and the same screenshots are still selected.
- Leaving the screen or reloading the page loses the list.

### Setup

- The Mistral API key goes in .env. Only the page's own server reads it, and it never reaches the browser.
- Without a key, the rest of the page works as now, and the button says what is missing.
- The README covers the key, what is sent to Mistral, and the steps above.

## References

### Task

- src/server/moves/photo-mover.ts - open first: PhotoMover.archive (page server) already archives photos chosen by hand
- src/page/views/grid/archive-selected-button.tsx - open when adding the button, since it also acts on the selection
- src/immich/image-reader.ts - open when fetching the images to send. ImageReader.readImage (Immich client) offers three sizes
- src/server/server-config.ts - open when adding the Mistral key, since a missing key must not stop the page. FULL_SIZE_MEMORY_GB is the optional setting to follow
- src/page/hooks/use-copy.ts - open when copying the list. Its copy function does not tell the caller whether it worked

### Project

- [Grid console](../../2026-12-28c-grid-console/1-requirements/4-album-grid.md) - open when placing the button. It moves the grid's controls into a panel and sorts them by kind
- [View addresses](../../2026-12-27d-view-addresses/1-requirements/1-requirements.md) - open when adding the weekly picks screen, since it gives each view an address

### Architecture

- [DeepSeek V4.1 Flash 1214](https://docs.mistral.ai/resources/release-notes/2026-12-22-deepseek-v4-1-flash-1214-release.md) - open when writing the request to the model: Mistral's release note, with its API model ID, deepseek-v4-1-flash-1214, and its token limits. It replaces 1017, which is deprecated
- [Mistral's known limitations](https://docs.mistral.ai/resources/known-limitations) - open when choosing the image size and how many go in one request. It allows 20 MB an image, and gives no number of images for a request
