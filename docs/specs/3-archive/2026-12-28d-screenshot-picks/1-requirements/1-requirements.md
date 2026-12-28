---
created: 2026-12-28
updated: 2026-12-28
---

# Turn screenshots into a list of weekly picks

## Motivation

When someone mentions something interesting, the user often searches for it and takes a screenshot to refer to later. The screenshots end up in Immich among the photos. Getting them into the week's picks in Obsidian means opening each one and typing out what it shows.

A weekly pick here is a line of text about a thing worth remembering, such as a book, a film or a product. It is not the "pick" mark this page puts on photos to keep.

Some screenshots hold a quote instead: words worth keeping as they stand, which a summary would lose. Others are photos of a product, often with little text.

## In Scope

### Choosing The Screenshots

- The user selects one or more screenshots in the grid, in an album or the timeline, with the selection that is there now.
- A button in the console's Commit section, "Summarise the 3 selected with Mistral", sends the selected screenshots to be read. Shift+S does the same.
- Nothing is sent to Mistral until that button or its key is pressed, and then only the selected images.

### Reading Them

- A model that understands images, called through Mistral's API, reads the text in each screenshot. Many are Google searches or sections of Guardian articles.
- It finds the most important thing the screenshot refers to, such as a book, a film, an author, a product, or a workshop and its facilitator.
- A photo of a product gives a pick. Its name is the brand and model where they can be read, or else a plain description. The model does not guess a brand from the look of the thing.
- When the point of the screenshot is the words themselves, it is a quote. The model copies them word for word, with who said them and where when the screenshot shows it.
- For anything else, it returns the name of that thing and one or two short points: what it is, and what helps to look it up later. Prices, contact details, slogans and history are left out. A web address is included only when the screenshot shows it in full, per D1 in [the decisions](decisions/1-index.md).
- The user leans towards a DeepSeek model. Mistral hosts one that takes images, DeepSeek V4.1 Flash 1017, so the page uses it unless .env names another.
- The page shows that it is working, and the user can cancel.
- When Mistral refuses or cannot be reached, the page says why. The selection stays, so the user can try again.

### The Weekly Picks Screen

- It shows the picks as a markdown list, ready to paste into the week's note in Obsidian.
- A pick is a line with the name, and its author, maker or host after a hyphen. Under it come bullets: the full web address where there is one, then the points. A blank line parts one pick from the next. Nothing is tagged, since the user adds tags in Obsidian.
- Quotes come after the picks, each on a line of its own. The line is the words in quotation marks, then a dash and who said them, then the source in brackets.
- Several screenshots of one thing give one pick, so there can be fewer picks than screenshots to delete.
- The user can edit the text of each pick and quote before copying it, per D2.
- It shows the screenshots in a grid on the right of the list, so the user can check one against the other.
- A click on a screenshot makes it fill the right side, with the list still beside it and its lines marked. Another click brings the grid back, where the user can choose another.
- A tick in the corner of a screenshot says that it gave a pick or a quote, and a yellow cross that it did not.
- An Exclude button under each screenshot takes it and its text off the screen. It is not deleted, and stays in the album. A thing with several screenshots stays in the list until all of them are excluded.
- Screenshots the model could make nothing of are pointed out. They are deleted with the rest unless excluded, per D3 in [the decisions](decisions/1-index.md).
- One button copies the list and moves every screenshot left on the screen to Immich's trash, per D4. It says how many it will delete.
- A screenshot that is picked, a favourite that counts as picked, or one marked to archive is not deleted. The page points it out.
- The other albums a screenshot is in show beside it, since deleting takes it out of them all.
- It copies first. If copying fails, nothing is deleted.
- If deleting fails, the page says so, and the list stays on screen.
- When both work, the page goes back to the grid and says how many it deleted. The undo button there brings them back, as it does for any other delete.
- When no screenshot gives a pick or a quote, the page says so, and there is nothing to copy or delete.
- The user can go back to the grid without copying or deleting anything, and the same screenshots are still selected.
- Leaving the screen or reloading the page loses the list.

### Setup

- The Mistral API key goes in .env. Only the page's own server reads it, and it never reaches the browser.
- Without a key, the rest of the page works as now, and the button says what is missing.
- The README covers the key, what is sent to Mistral, and the steps above.

## References

### Task

- src/server/moves/photo-mover.ts - open first: PhotoMover.applyMarks (page server) deletes any photos given but the picked and those marked to archive, when trashesUnpicked is true
- src/page/views/sections/commit-section.tsx - open when adding the button
- src/immich/image-reader.ts - open when fetching the images to send. ImageReader.readImage (Immich client) offers three sizes
- src/server/server-config.ts - open when adding the Mistral key, since a missing key must not stop the page. FULL_SIZE_MEMORY_GB is the optional setting to follow
- src/page/hooks/use-copy.ts - open when copying the list. Its copy function does not tell the caller whether it worked

### Project

- [Grid console](../../../3-archive/2026-12-28c-grid-console/1-requirements/4-album-grid.md) - open when placing the button. It moved the grid's controls into a panel and sorted them by kind
- [View addresses](../../../3-archive/2026-12-27d-view-addresses/1-requirements/1-requirements.md) - open when adding the weekly picks screen, since it gives each view an address

### Architecture

- [DeepSeek V4.1 Flash 1017](https://docs.mistral.ai/models/deepseek-v4-flash-1017) - open when writing the request to the model: its API model ID, deepseek-v4-1-flash-1017, and its token limits. Mistral announced 1214 as its replacement on 2026-12-22, but its API does not accept that ID for every key
- [Mistral's known limitations](https://docs.mistral.ai/resources/known-limitations) - open when choosing the image size and how many go in one request. It allows 20 MB an image, and gives no number of images for a request
