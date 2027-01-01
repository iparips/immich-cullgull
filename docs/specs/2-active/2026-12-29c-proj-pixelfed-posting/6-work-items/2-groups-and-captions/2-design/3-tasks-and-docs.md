---
created: 2026-12-29
updated: 2027-01-01
---

# Tasks and Docs

Each commit leaves `bun run build` green on its own. Line numbers were read at commit b4f9669.

1. Add AssetSearcher.findAssets (Shared, new): src/shared/immich/asset-searcher.ts:14-16 and 21-35.
2. Add src/posting/rules with TagPattern, and src/posting/immich with PostTagReader and GroupReader (Posting, new).
3. Add migration 2 and src/posting/groups, with LimitsRefresher and AccountRepository.saveLimits (Posting, new).
   - src/posting/store/posting-schema.ts:17 - MIGRATIONS
   - src/posting/store/index.ts and src/posting/accounts/index.ts - what each exports
   - src/posting/store/tests/posting-schema.test.ts:33-34 - the tables and the version
4. Add src/posting/photos.
5. Add PostChecker and CharacterCount (Posting, new), with GroupView and GroupPhotoView (Posting, new). PostsView (Posting, new) waits for commit 6, since fallow refuses a type nothing uses.
6. Add PostsView, PostsViewReader (Posting, new), the routes and their wiring.
   - src/posting/wiring/posting-server-factory.ts:34-66
7. Add ZonedTimes (Posting, new), and the zone on the day access expires.
   - src/posting/page/views/account-summary.tsx:5 and 28, app.tsx:6-8, connection-panel.tsx:7 and 18-24, src/posting/page/main.tsx:11
   - src/posting/page/views/tests/app.test.tsx:15-16 and 39-44
8. Add the page.
9. Change the docs, as below.

As in Connecting Pixelfed, a package's index.ts arrives in the commit that first imports it.

After commit 8, open the page in a browser against a made-up Immich: a small Bun script, outside the repo, that answers /api/albums, /api/tags, /api/search/metadata and the thumbnail route. Compare it with the [wireframes](wireframes/1-index.md). The [tasks](../../1-connecting-pixelfed/2-design/5-tasks.md) of Connecting Pixelfed say how to keep clear of the user's container. The account row can be written straight into the trial's database, so nothing calls a real Pixelfed.

## docs/user/posting/index.md

The first paragraph gains: "It shows your photos in groups, ready to post." In "Connecting Your Account", "the day access expires" becomes "the day access expires, in your browser's time zone". Before "What Is Kept":

```markdown
## Choosing What to Post

1. Choose an album under Groups. Photos outside it are never shown there, whatever their tags.
2. In Immich or Lightroom, give the photos of one post the same tag, made of cullgull, a year and month, and a title: cullgull/2026-12/lisbon-trams.
3. Press "Refresh". Each tag is one group, with its photos in the order they were taken. Click one to open it.

- The month keeps titles apart, so you can post the same subject again in another one. It has to look like 2026-12, but publishing in a later month is fine.
- The title is a label for you, and is not sent. Rename the tag before publishing if you like. The caption stays.
- Photos with another tag under cullgull/, such as cullgull/trams, are in no group. The page says how many there are.
- Tags outside cullgull/ are ignored.
- Archived photos are left out. So are videos, and the page says how many.
- A group cannot be published while one of its photos is in another group too, or has a tag below the title. The page names the photo.
- When a group holds more photos than your server takes, the page marks the ones that will not be sent.

## Writing the Caption

Type a caption, and alt text for each photo. Both are saved as you type. The page counts characters against your own server's limits, which it reads on "Refresh", and lists what would stop the group from being published.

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

In "Connecting Your Account", the sentence on deleting the database gains a warning: "This also deletes your captions and alt text, so copy them first."

## The Project's Architecture

These change in a commit of their own, in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/4-architecture:

- 1-architecture.md: "Of posting, the sign-in to Pixelfed and the groups with their text are built. Mistral so far only summarises screenshots, for culling."
- 3-containers.md: "Partly built: the Posts page and the database hold the Pixelfed account, the album, and the groups with their text." Prepared moves from the class designed to built.
- 4-components.md: Groups and Photos lose "new" in their labels, and move from the class designed to built.

## AGENTS.md

In the Bun bullet, "store, secrets, pixelfed and accounts in src/posting" becomes "store, secrets, pixelfed, accounts, groups, photos and posts-view in src/posting".

README.md needs no change.
