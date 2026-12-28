---
created: 2026-12-28
updated: 2026-12-28
---

# Replacement Text

The sections not named here stay as they are.

## Table of Contents

1. [README: What It Does](#readme-what-it-does)
2. [README: Setup](#readme-setup)
3. [README: Summarising Screenshots](#readme-summarising-screenshots)
4. [README: The Four Kinds Of Button](#readme-the-four-kinds-of-button)
5. [.env.example](#envexample)
6. [AGENTS.md](#agentsmd)

## README: What It Does

After the bullet on copying a file name, add:

> - Summarises screenshots into a markdown list of picks and quotes for your notes, read by a model at Mistral, and deletes them. This is optional and needs a Mistral API key.

## README: Setup

After the paragraph that starts "The key stays in .env", add:

> To summarise screenshots, also make an API key in [Mistral's console](https://console.mistral.ai/api-keys) and set MISTRAL_API_KEY in .env. Then start the page again. Without it, everything else still works. Mistral charges for each screenshot read. This key too is read only by the page's own server.

## README: Summarising Screenshots

A new section after "Archiving", with its line in the table of contents:

> ## Summarising Screenshots
>
> A model lists what your screenshots are about, such as a book, a film, a workshop or a product, as weekly picks for your notes. A screenshot of a quote is copied word for word instead. This has nothing to do with picking photos to keep.
>
> 1. Select the screenshots in the grid.
> 2. Press "Summarise the 3 selected with Mistral", or Shift+S.
> 3. Check the list against the screenshots beside it. Click one to see it large, with its text marked, and click it again to go back. A tick in the corner means something was found, and a yellow cross that nothing was.
> 4. Edit the text if you like. Press "Exclude" under a screenshot to take it and its text off the screen. It stays in the album.
> 5. Press "Copy and delete", then paste the list into your notes.
>
> - Only the selected images go to Mistral, and only when you press that button or its key. Everything visible in them goes too. A photo you cropped in Immich goes cropped.
> - Several screenshots of one thing give one pick.
> - A web address is listed only when the screenshot shows all of it. The model can still misread a name, a quote or an address, so check them.
> - Deleting moves every screenshot left on the screen to Immich's trash, and out of every album it is in. That includes those in which nothing was found. The undo button brings them back, one step at a time as for any delete.
> - Those you excluded, picked or marked to archive stay in the grid, still selected. An Immich favourite counts as picked.
> - If copying fails, nothing is deleted. With nothing to copy, the button only deletes.
> - The list is not kept. Leaving the screen or reloading the page loses it, with your edits.
>
> The model is DeepSeek V4.1 Flash 1017, hosted by Mistral. To use another that takes images, set MISTRAL_MODEL in .env to its API model ID and start the page again.

## README: The Four Kinds Of Button

The line on Commit gains a sentence at its end:

> - Commit deletes the photos you marked, or archives those open or selected, at once. In the grid it also sends selected screenshots to be summarised.

## .env.example

Add at the end:

```shell
# Optional. An API key from https://console.mistral.ai/api-keys, to summarise screenshots.
# The screenshots you choose are sent to Mistral.
MISTRAL_API_KEY=

# Optional. The API model ID of a Mistral-hosted model that takes images. Empty means
# deepseek-v4-1-flash-1017.
MISTRAL_MODEL=
```

## AGENTS.md

Two lines change:

> - src/immich, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.
> - Tests never call a real Immich or Mistral.
