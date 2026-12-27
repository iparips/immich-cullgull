---
created: 2026-12-28
updated: 2026-12-28
---

# Replacement Text

The sections not named here stay as they are.

## README: What It Does

After the bullet on copying a file name, add:

> - Summarises screenshots into a markdown list for your notes, read by a model at Mistral, and deletes them. This is optional and needs a Mistral API key.

## README: Setup

After the paragraph that starts "The key stays in .env", add:

> To summarise screenshots, also make an API key in [Mistral's console](https://console.mistral.ai/api-keys) and set MISTRAL_API_KEY in .env. Then start the page again. Without it, everything else still works. Mistral charges for each screenshot read. This key too is read only by the page's own server.

## README: Summarising Screenshots

A new section after "Archiving", with its line in the table of contents:

> ## Summarising Screenshots
>
> A model lists what your screenshots are about, such as a book, a film or a workshop, as weekly picks for your notes. This has nothing to do with picking photos to keep.
>
> 1. Select the screenshots in the grid.
> 2. Press "Summarise the 3 selected with Mistral".
> 3. Check the list against the screenshots beside it. Click one to see it large, with its line marked, and click it again to go back.
> 4. Press "Copy and delete", then paste the list into your notes.
>
> - Only the selected images go to Mistral, and only when you press that button. Everything visible in them goes too. A photo you cropped in Immich goes cropped.
> - Several screenshots of one thing give one line.
> - A web address is listed only when the screenshot shows all of it. The model can still misread a name or an address, so check them.
> - Deleting moves the screenshots in the list to Immich's trash, out of every album they are in. The undo button brings them back.
> - Screenshots in which nothing was found stay in the grid, still selected. So do any you picked or marked to archive.
> - If copying fails, nothing is deleted.
> - The list is not kept. Leaving the screen or reloading the page loses it.
>
> The model is DeepSeek V4.1 Flash 1214, hosted by Mistral. To use another that takes images, set MISTRAL_MODEL in .env to its API model ID and start the page again.

## .env.example

Add at the end:

```shell
# Optional. An API key from https://console.mistral.ai/api-keys, to summarise screenshots.
# The screenshots you choose are sent to Mistral.
MISTRAL_API_KEY=

# Optional. The API model ID of a Mistral-hosted model that takes images. Empty means
# deepseek-v4-1-flash-1214.
MISTRAL_MODEL=
```

## AGENTS.md

Two lines change:

> - src/immich, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.
> - Tests never call a real Immich or Mistral.
