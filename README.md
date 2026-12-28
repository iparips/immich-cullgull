# Immich Keepers

> [!WARNING]
> This is an early alpha that deletes photos. They go to Immich's trash, never straight to permanent deletion. See [Before You Delete](#before-you-delete).

You took twelve shots of the same sunset, and you want one. Immich Keepers puts all twelve side by side, zooms into them together so you can see which is sharp, and clears out the rest with one button.

It is a local web page for culling the photos in your own [Immich](https://immich.app) library, an album at a time or the whole timeline. It is unofficial, and not affiliated with Immich.

## Table of Contents

1. [Why You Might Like It](#why-you-might-like-it)
2. [What It Does](#what-it-does)
3. [Getting Started](#getting-started)
4. [Before You Delete](#before-you-delete)
5. [What It Does Not Do](#what-it-does-not-do)
6. [What Leaves Your Computer](#what-leaves-your-computer)
7. [User Guide](#user-guide)
8. [Contributing](#contributing)
9. [Licence](#licence)

## Why You Might Like It

- It gathers the repeats for you. One key groups the photos taken seconds apart.
- You compare, rather than remember. Zoom into one face, and every photo zooms to the same spot.
- It is quick. Arrows, P to pick, X to cull, N for the next group: your hands stay on the keyboard.
- It is forgiving. Undo steps back through culls, deletes and archives, and deleted photos wait in Immich's trash.
- You can stop halfway. Your marks are ordinary Immich tags, and your groups are still there when you come back.

## What It Does

| You want to                           | Immich Keepers                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| Thin out bursts and repeated shots    | Groups them by time, or by hand, and compares each group at full size              |
| Keep the best and drop the rest       | Deletes everything you did not pick, or only what you culled                       |
| Protect photos you already love       | Counts your Immich favourites as keepers from the start                            |
| Clean up years of photos              | Opens your whole timeline, filtered by year, mark or orientation                   |
| Clear photos away without deleting    | Archives them in Immich                                                            |
| Sort photos into albums               | Shows the albums a photo is in, and adds it to or takes it out of any you can edit |
| Get through a pile of old screenshots | Lists the books, films and quotes in them for your notes, then deletes them        |

The last one is optional, and uses a model at Mistral.

## Getting Started

You need [Bun](https://bun.sh) and a running Immich server. This was written against Immich v4.0.1, and other versions are untested.

1. Clone this repo, then run `bun install` in its folder.
2. In Immich, create an API key under Account Settings, API Keys, with the [permissions below](#api-key-permissions).
3. Copy .env.example to .env, then fill in your Immich address and the key.
4. Run `bun start`, then open http://localhost:2285. Press Ctrl-C in the terminal to stop it.

### Your First Cull

Use a small album, so you can see what each button takes before trusting it with a large one.

1. Open the album and press A. Photos taken within 10 seconds of each other are grouped.
2. Press Enter to open the first group side by side.
3. Zoom with the wheel or a pinch, and drag to move. Every photo follows.
4. Move between photos with the arrows, and press P on each one to keep.
5. Press "Delete the unpicked". The rest go to Immich's trash, and you return to the grid.
6. Press Z to bring them back, or Enter to open the next group.

Press ? in any view of an album to list its shortcuts.

### API Key Permissions

| Used for                                          | Permissions                                                  |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Showing albums and photos                         | album.read, asset.read, asset.view, asset.download, tag.read |
| Marking picks and culls                           | tag.create, tag.asset                                        |
| Deleting and restoring                            | asset.delete                                                 |
| Archiving and changing favourites (optional)      | asset.update                                                 |
| Adding photos to albums, or back again (optional) | albumAsset.create                                            |
| Taking photos out of albums (optional)            | albumAsset.delete                                            |
| Making a new album (optional)                     | album.create                                                 |

Without an optional permission, everything else still works.

## Before You Delete

- Deleting a photo removes it from every album it is in, not only the one you are culling.
- In the album grid, "Delete the unpicked" takes every photo without a pick, those you have not looked at included. Side by side, it takes only the photos you are comparing.
- Undo lasts until you reload the page or open another album. After that, restore photos from Trash in Immich, which empties after 30 days unless you changed it.
- With Immich's trash turned off, this page refuses to delete.

More in [Deleting and Restoring](docs/user/5-deleting-and-restoring.md).

## What It Does Not Do

- No choosing for you. It groups photos by time, and you pick the keepers.
- No use from a phone or another computer. The page answers only on the computer it runs on.
- No grouping of videos. They show in the grid, where you can still mark them.

## What Leaves Your Computer

The page talks only to your Immich server, unless you set up summarising screenshots. Your API keys stay in .env and never reach the browser.

Summarising sends the screenshots you selected to Mistral, and only when you press its button or key. More in [Summarising Screenshots](docs/user/7-summarising-screenshots.md#what-is-sent).

## User Guide

- [Culling an Album](docs/user/2-culling-an-album.md) - grouping similar photos, comparing them, marking keepers and rejects, and finishing a group
- [Finding Photos](docs/user/3-finding-photos.md) - the list of albums, filters and order, the whole timeline, and bookmarking a view
- [Keyboard Shortcuts](docs/user/4-keyboard-shortcuts.md) - every key in each view, and what Enter opens
- [Deleting and Restoring](docs/user/5-deleting-and-restoring.md) - what each delete takes, archiving, undo, and getting a photo back
- [Albums of a Photo](docs/user/6-albums-of-a-photo.md) - seeing which albums a photo is in, and adding it to or taking it out of them
- [Summarising Screenshots](docs/user/7-summarising-screenshots.md) - turning screenshots into notes with a model at Mistral, and what is sent
- [Settings and Saved Data](docs/user/8-settings-and-saved-data.md) - the .env settings, and what is kept in Immich, in the browser and on disk
- [Troubleshooting](docs/user/9-troubleshooting.md) - slow pages, missing permissions, photos that seem missing, and starting again

## Contributing

Run `bun run verify` before raising a change: it runs the type check, tests, lint, formatting and build. Why each feature behaves as it does is in [docs/specs](docs/specs).

## Licence

[MIT](LICENSE). If you build on this, a link back is appreciated.
