# Summarising Screenshots

A model lists what your screenshots are about, such as a book, a film, a workshop or a product, as weekly picks for your notes. A screenshot of a quote is copied word for word instead. This has nothing to do with picking photos to keep.

With posting to Pixelfed set up, the same key also has Mistral [write the text of each new group](posting/index.md#having-mistral-write-the-text). You can turn that off on its Settings page.

This is optional, and needs a Mistral API key. Make one in [Mistral's console](https://console.mistral.ai/api-keys), set MISTRAL_API_KEY in .env, and run `make restart`. Mistral charges for each screenshot read.

## Making a List

1. Select the screenshots in the grid.
2. Press "Summarise the 3 selected with Mistral", or Shift+S.
3. Check the list against the screenshots beside it. Click one to see it large, with its text marked, and click it again to go back. A tick in the corner means something was found, and a yellow cross that nothing was.
4. Edit the text if you like. Press "Exclude" under a screenshot to take it and its text off the screen. It stays in the album.
5. Press "Copy and delete", then paste the list into your notes.

The list is not kept. Leaving the screen or reloading the page loses it, with your edits.

## What Is Sent

Only the selected images go to Mistral, and only when you press that button or its key. Everything visible in them goes too. A photo you cropped in Immich goes cropped.

## Check What It Found

- Several screenshots of one thing give one pick.
- A web address is listed only when the screenshot shows all of it. The model can still misread a name, a quote or an address, so check them.

## What Is Deleted

- Deleting moves every screenshot left on the screen to Immich's trash, and out of every album it is in. That includes those in which nothing was found. The undo button brings them back, one step at a time as for any delete.
- Those you excluded or picked stay in the grid, still selected. An Immich favourite counts as picked.
- If copying fails, nothing is deleted. With nothing to copy, the button only deletes.

## Choosing a Model

The model is DeepSeek V4.1 Flash 1017, hosted by Mistral. To use another that takes images, set MISTRAL_MODEL in .env to its API model ID and run `make restart`.
