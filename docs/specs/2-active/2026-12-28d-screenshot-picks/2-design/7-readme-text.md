---
created: 2026-12-28
updated: 2026-12-28
---

# Replacement Text

The sections not named here stay as they are.

## README: What It Does

After the bullet on copying a file name, add:

> - Turns screenshots into a markdown list of what they show, read by a model at Mistral, and archives them. This is optional and needs a Mistral API key.

## README: Setup

After the paragraph that starts "The key stays in .env", add:

> To turn screenshots into weekly picks, also make an API key in [Mistral's console](https://console.mistral.ai/api-keys) and set MISTRAL_API_KEY in .env. Then start the page again. Without it, everything else still works. Mistral charges for each screenshot read. This key too is read only by the page's own server.

## README: Weekly Picks

A new section after "Archiving", with its line in the table of contents:

> ## Weekly Picks
>
> A weekly pick is a line about something worth remembering, such as a book or a film in a screenshot. It has nothing to do with picking photos to keep.
>
> 1. Select the screenshots in the grid.
> 2. Press "Send 3 to Mistral for weekly picks".
> 3. Check the list against the screenshots beside it.
> 4. Press "Copy and archive", then paste the list into your notes.
>
> - Only the selected images go to Mistral, and only when you press that button. Everything visible in them goes too. A photo you cropped in Immich goes cropped.
> - Several screenshots of one thing give one pick.
> - A web address is listed only when the screenshot shows all of it. The model can still misread a name or an address, so check them.
> - Screenshots that gave no pick are not archived, and stay selected in the grid.
> - If copying fails, nothing is archived. The undo button takes the archive back.
> - The list is not kept. Leaving the screen or reloading the page loses it.
>
> The model is DeepSeek V4.1 Flash 1214, hosted by Mistral. To use another that takes images, set MISTRAL_MODEL in .env to its API model ID and start the page again.

## .env.example

Add at the end:

```shell
# Optional. An API key from https://console.mistral.ai/api-keys, to turn screenshots into weekly
# picks. The screenshots you choose are sent to Mistral.
MISTRAL_API_KEY=

# Optional. The API model ID of a Mistral-hosted model that takes images. Empty means
# deepseek-v4-1-flash-1214.
MISTRAL_MODEL=
```

## AGENTS.md

Two lines change:

> - src/immich, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.
> - Tests never call a real Immich or Mistral.
