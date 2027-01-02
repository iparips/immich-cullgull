# Immich Cullgull

<img src="cullgull.jpeg" width="67%" alt="A scowling seagull in a cowboy hat and poncho, holding a camera outside the Last Shot Saloon">

Your photo library is full. You could buy more storage, and give those 12 photos of the same sunset a roomier home. Or you could admit that the sun was not doing anything different in the other 11.

Immich Cullgull lines up multiple photos side by side and zooms into them together, so you can see which one is best. One button then clears out the rest. The sun will not be told.

It is a local web page for culling the photos in your own [Immich](https://immich.app) library, an album at a time or the whole timeline. It is unofficial, and not affiliated with Immich.

## Table of Contents

1. [Why You Might Like It](#why-you-might-like-it)
2. [Getting Started](#getting-started)
3. [Ways to Use It](#ways-to-use-it)
4. [Before You Delete](#before-you-delete)
5. [What It Does Not Do](#what-it-does-not-do)
6. [What Leaves Your Computer](#what-leaves-your-computer)
7. [User Guide](#user-guide)
8. [Contributing](#contributing)
9. [Licence](#licence)

## Why You Might Like It

- It is quick. Arrows, P to pick, X to cull, N for the next group: your hands stay on the keyboard.
- It is forgiving. Undo steps back through culls, deletes, archives and crops, and deleted photos wait in Immich's trash.
- It knows your favourites. Photos you starred in Immich count as picked from the start.
- You can stop halfway. Your marks are ordinary Immich tags, and your groups are still there when you come back.

## Getting Started

You need a running Immich server and [Docker](https://www.docker.com). This was written against Immich v4.0.1 and Docker Desktop on a Mac. Other versions and Linux are untested.

1. Clone this repo.
2. In Immich, create an API key under Account Settings, API Keys, with the [permissions below](#api-key-permissions).
3. Copy .env.example to .env, then fill in your Immich address and the key.
4. Run `make start` in the repo's folder. It needs ports 80 and 2285. If Docker says one is in use, stop what uses it and run the command again.
5. Open http://cullgull.localhost. http://localhost:2285 works too, and still has [the groups you made there](docs/user/8-settings-and-saved-data.md#kept-in-the-browser).

The page runs in the background, and starts whenever Docker does.

- To update it, pull the new code, then run `make start` again.
- To stop it, run `make stop`.
- If the page does not open, run `make logs` to see why.

### API Key Permissions

| Used for                                                    | Permissions                                                                                            |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Showing albums and photos                                   | album.read, asset.read, asset.view, asset.download, tag.read                                           |
| Marking picks and culls                                     | tag.create, tag.asset                                                                                  |
| Deleting and restoring                                      | asset.delete                                                                                           |
| Archiving and changing favourites (optional)                | asset.update                                                                                           |
| Adding photos to albums, or back again (optional)           | albumAsset.create, and album.create for a new album                                                    |
| Taking photos out of albums (optional)                      | albumAsset.delete                                                                                      |
| Cropping and straightening (optional)                       | asset.upload, asset.edit.get, asset.edit.create, asset.edit.delete, asset.update                       |
| Posting to Pixelfed (optional), in a second key made for it | album.read, asset.read, asset.view, tag.read, and tag.create and tag.asset to group photos on the page |

Without an optional permission, everything else still works.

## Ways to Use It

Start with a small album, to see what each button takes before trusting it with a large one. Press ? in any view of an album to list its shortcuts.

### Let It Find the Repeats

For an album full of bursts and near-identical shots.

1. Open the album and press A. Photos taken within 10 seconds of each other are grouped.
2. Press Enter to open the first group side by side.
3. Zoom with the wheel or a pinch, and drag to move. Every photo follows.
4. Move between photos with the arrows, and press P on each one to keep.
5. Press "Delete the unpicked". The rest go to Immich's trash, and the next group opens.
6. Press Z to bring them back, or carry on. After the last group, you return to the grid.

### Compare Recent Photos

For a quick tidy of the latest photos, with no groups to set up.

1. Open "All photos in the timeline", which shows the newest first. In an album, choose "Newest first".
2. Click the first photo of a set, then hold Shift and click the last.
3. Press Enter to compare them side by side.
4. Press P on each one to keep, then press "Delete the unpicked". You return to the grid, ready for the next set.

### Crop and Straighten a Photo

For a keeper with a crooked horizon or too much around the edges. Immich's own editor turns a photo only by quarter turns. Here you can rotate it by any angle up to 45 degrees, in steps of a tenth.

1. Open a photo and press R.
2. Drag outside the frame to rotate the photo. A fine grid shows meanwhile, to line the horizon up against.
3. Drag a corner to crop, or choose a shape such as 3:2 or 16:9. Drag inside the frame to move the photo.
4. Press L to black out what the crop cuts off, and see how the photo will look.
5. Press Enter to save. Z takes it back.

A rotated photo is saved as a new one with the same date, place and albums, and the original goes to Immich's archive. Press R on the new photo to change the crop, starting from the original. See [Cropping and Straightening](docs/user/2-culling-an-album.md#cropping-and-straightening).

### Turn Screenshots Into Notes

For a pile of old screenshots of books, films, products and quotes. This is optional, and needs [a Mistral API key](docs/user/7-summarising-screenshots.md).

1. Select the screenshots in the grid, then press Shift+S to send them to Mistral.
2. Check the summary against the screenshots beside it, and edit the text if you like.
3. Press "Copy and delete", then paste the summary into your notes. The screenshots go to Immich's trash.

### Other Jobs

- Move photos between albums: right-click one photo, or several selected, then untick the album to leave and choose the one to join. See [Albums of a Photo](docs/user/6-albums-of-a-photo.md).
- Cull blurry shots as you browse: double-click a photo, step through with the arrows, and press X on each reject. Then press "Delete the culled" in the grid.
- Narrow years of photos down by year, mark or orientation. See [Finding Photos](docs/user/3-finding-photos.md).
- Archive photos, to clear them away without deleting. See [Archiving](docs/user/5-deleting-and-restoring.md#archiving).
- Post photos to Pixelfed: group them by tag, correct the text Mistral suggests or type your own, and publish each group as one post, at once or on a schedule. See [Posting to Pixelfed](docs/user/posting/index.md).

## Before You Delete

- Deleting a photo removes it from every album it is in, not only the one you are culling.
- In the album grid, "Delete the unpicked" takes every photo without a pick, those you have not looked at included. Side by side, it takes only the photos you are comparing, and the timeline offers it only there.
- Undo lasts until you reload the page or open another album. After that, restore photos from Trash in Immich, which empties after 30 days unless you changed it.
- With Immich's trash turned off, this page refuses to delete.

More in [Deleting and Restoring](docs/user/5-deleting-and-restoring.md).

## What It Does Not Do

- No choosing for you. It groups photos by time, and you pick the keepers.
- No use from a phone or another computer. The page answers only on the computer it runs on.
- No grouping of videos. They show in the grid, where you can still mark them.

## What Leaves Your Computer

The page talks only to your Immich server, unless you set up summarising screenshots or posting to Pixelfed. Your API keys stay in .env and never reach the browser. Summarising sends the screenshots you selected to Mistral, and only when you press its button or key. More in [Summarising Screenshots](docs/user/7-summarising-screenshots.md#what-is-sent). With posting set up too, each new group's pictures, title, descriptions and alt text go to Mistral without being asked for, until you turn that off. More in [What Mistral Gets](docs/user/posting/index.md#what-mistral-gets). Connecting a [Pixelfed account](docs/user/posting/index.md) sends your server the name Cullgull and the address of the Posts page. Before each suggested caption, Cullgull reads that server's trending tags, which tells it nothing of your photos. Publishing sends it the photos, caption and alt text of the group you chose, when you press "Publish now", or at a posting time once you approved it. The photos carry camera details, but no place or date.

## User Guide

The [user guide](docs/user/1-index.md) covers every feature, with the full list of [keyboard shortcuts](docs/user/4-keyboard-shortcuts.md) and [troubleshooting](docs/user/9-troubleshooting.md).

## Contributing

To work on the page, install [Bun](https://bun.sh) and run `bun install`. Run `make stop`, then `bun run dev`, which serves the page at http://localhost:2285 without Docker. Press Ctrl-C to stop it. The tests also need Node 22.13 or later. To work on the Posts page, run `make secrets/posting.key` once, then open http://posts.cullgull.localhost:2285.

Run `bun run build` before raising a change: it runs the type check, tests, lint and formatting, bundles the page, then writes the code health page to `reports/index.html`. Why each feature behaves as it does is in [docs/specs](docs/specs).

## Licence

Copyright (C) 2026 Ilya Paripsa. Licensed under the [GNU Affero General Public License, version 3 only](LICENSE). If you build on this, a link back is appreciated.
