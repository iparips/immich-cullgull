---
created: 2026-12-29
updated: 2026-12-31
---

# Tasks and Docs

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 0cdc64a, before sub-spec 1.

1. Add AssetSearcher.findAssets (Shared, new): src/shared/immich/asset-searcher.ts:14-16 and 21-35.
2. Add src/posting/immich with PostTagReader and GroupReader (Posting, new).
3. Add migration 2 and src/posting/groups, with LimitsRefresher and AccountRepository.saveLimits (Posting, new).
4. Add src/posting/photos.
5. Add src/posting/rules, with GroupView and GroupPhotoView (Posting, new). PostsView (Posting, new) waits for commit 6, since fallow refuses a type nothing uses.
6. Add PostsView, PostsViewReader (Posting, new), the routes and their wiring.
7. Add the page.
8. Change the docs, as below.

As in sub-spec 1, a package's index.ts arrives in the commit that first imports it.

After commit 7, open the page in a browser against a made-up Immich: a small Bun script, outside the repo, that answers /api/albums, /api/tags, /api/search/metadata and the thumbnail route. Compare it with the [wireframes](wireframes/1-index.md). Sub-spec 1's [tasks](../../1-connecting-pixelfed/2-design/5-tasks.md) say how to keep clear of the user's container. The account row can be written straight into the trial's database, so nothing calls a real Pixelfed.

## docs/user/posting/index.md

The first paragraph gains: "It shows your photos in groups, ready to post." Before "What Is Kept":

```markdown
## Choosing What to Post

1. Choose an album on the Posts page. Photos outside it are never shown there, whatever their tags.
2. In Immich or Lightroom, give the photos of one post the same tag, made of cullgull, a month and a title: cullgull/2026-12/lisbon-trams.
3. Press "Refresh" on the Posts page. Each tag is one group, with its photos in the order they were taken.

- The month keeps titles apart, so you can post the same subject again in another one. Cullgull does not read it as a date, so publishing in a later month is fine.
- The title is a label for you, and is not sent. Rename the tag before publishing if you like. The caption stays.
- Tags outside cullgull/ are ignored, so keep other tags out from under it.
- Archived photos are left out.
- A group cannot be published while it holds a video, or a photo with two titles. The page names the photo.
- When a group holds more photos than your server takes, the page marks the ones that will not be sent.

## Writing the Caption

Type a caption, and alt text for each photo. Both are saved as you type. The page counts characters against your own server's limits, which it reads on "Refresh".

Pixelfed removes anything in a caption that looks like an HTML tag, starting at a < with no space after it.

## What Is in Each Picture

The page shows each photo as it will be sent. Save one from the page to get the exact file.

- It is made from Immich's preview, with your edits, as an upright sRGB JPEG.
- It holds the camera, lens, aperture, shutter, ISO and focal length, where Immich knows them.
- It holds no place, date, serial number, name or copyright notice.
```

Under "What Is Kept", the first row changes and a last one is added:

| File                         | Holds                                                                  | If you delete it                               |
|------------------------------|------------------------------------------------------------------------|------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted, and your captions and alt text | You connect again, and type the captions again |
| state/posting/prepared/      | The pictures shown on the page                                         | They are made again                            |

## AGENTS.md

In the Bun bullet, "store, secrets, pixelfed and accounts in src/posting" becomes "store, secrets, pixelfed, accounts, groups, photos and posts-view in src/posting".

README.md needs no change.
