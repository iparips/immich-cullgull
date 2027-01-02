# Settings and Saved Data

## Settings

Settings live in .env. After changing one, run `make restart`.

An Immich address naming localhost means your computer. Messages show it as host.docker.internal, the name Docker gives it.

| Setting                | Needed   | What it is                                                                                                                                                                                                        |
|------------------------|----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| IMMICH_SERVER_URL      | Yes      | The address of your Immich server, without /api                                                                                                                                                                   |
| IMMICH_API_KEY         | Yes      | An Immich API key with the permissions in the [README](../../README.md#api-key-permissions)                                                                                                                       |
| FULL_SIZE_MEMORY_GB    | Optional | Gigabytes full-size photos may use, 1.6 by default. [When to lower it](9-troubleshooting.md#a-slow-page-or-a-crashed-tab)                                                                                         |
| MISTRAL_API_KEY        | Optional | Turns on [summarising screenshots](7-summarising-screenshots.md), and [text for your posts](posting/index.md#having-mistral-write-the-text). With posting set up, each new group is sent unless you turn that off |
| MISTRAL_MODEL          | Optional | The API model ID of another Mistral-hosted model that takes images                                                                                                                                                |
| POSTING_IMMICH_API_KEY | Optional | Turns on [posting to Pixelfed](posting/index.md)                                                                                                                                                                  |

Git ignores .env. Only the page's own server reads the keys, and they never reach the browser.

## Kept in Immich

- A pick is the tag "pick", and a cull is the tag "to-be-deleted". You can see and search for both in Immich.
- Immich also writes the tags to the photo's .xmp file.

## Kept in the Browser

Groups are kept for each album, in the browser you made them in and at the address you made them at. Groups made at http://localhost:2285 do not show at http://cullgull.localhost, and crops and the thumbnail size are kept apart in the same way. Clearing the browser's data for an address also clears its groups. With one album open in two tabs, the last change to the groups wins.

For your last 500 crops that made a new photo, the browser keeps the frame and which photo was the original, so that [you can change the crop later](2-culling-an-album.md#cropping-and-straightening). The photos themselves are only in Immich.

The browser's entries start with `immich-keepers.`, this page's former name, so that what was saved under it still works.

The size chosen with "Thumbnail size" is kept too, once for all albums. Clearing the same data forgets the crops too, and sets the size back to the smallest.

## Kept on Disk

| File                          | Remembers                        | If you delete it                                       |
|-------------------------------|----------------------------------|--------------------------------------------------------|
| state/looked-at.txt           | Photos you have looked at        | "Auto group" offers them again                         |
| state/unpicked-favourites.txt | Favourites you unpicked          | They are picked again                                  |
| state/last-album.txt          | The last ten albums you added to | The add list starts with the album Immich updated last |

The Posts page keeps [its own files](posting/index.md#what-is-kept).
