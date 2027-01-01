---
created: 2027-01-02
updated: 2027-01-02
---

# Tasks and Docs

## The Commits

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 1568e17. A package's index.ts exports a class in the commit that first imports it. Where fallow still refuses something nothing uses yet, join the commit to the next.

1. Tell which photos a tag change reached: PhotoTagger and TagChange (Shared, new).
   - src/shared/immich/tag-repository.ts:11-15, 35-43 and 51-65, and src/shared/immich/index.ts
2. Make slugs: TitleSlug and the new members of TagPattern (Posting).
   - src/posting/rules/tag-pattern.ts:1-24
3. Keep the photos of the album and a title for each group: migration 4, AlbumPhotoRepository, and GroupReader's fourth parameter.
   - src/posting/store/posting-schema.ts:40-44, and its test:49-50 and 71-72
   - src/posting/immich/group-reader.ts:13-27, album-sorter.ts:27-29 and models/album-groups.ts:5-8
   - src/posting/immich/tests/group-reader.test.ts:31-46, 92, 159-166 and 190
   - src/posting/groups/post-repository.ts:14-19, 53 and 81-85, and models/post.ts
   - src/posting/wiring/post-services-factory.ts:33-35 and 48, and src/posting/groups/tests/group-refresher.test.ts:31-34, 51, 69 and 93
   - src/posting/posts-view/tests/posts-view-reader.test.ts:47-50
4. Take importing out of the refresh: AlbumImporter (Posting, new).
   - src/posting/groups/group-refresher.ts:10-39, with its test
   - src/posting/wiring/post-services-factory.ts:22-26
5. Show titles and send the loose photos: LoosePhotoReader (Posting, new), PostsView and GroupView (Posting).
   - src/posting/posts-view/posts-view-reader.ts:13-17, 20-27, 60-70 and 72-83, with its test:51, 60, 74 and 102-116
   - src/posting/wiring/post-services-factory.ts:25
   - src/posting/wire/models/posts-view.ts:14-38, and src/posting/testUtils/a-posts-view.ts
   - src/posting/page/group-contents.ts:7-21, and src/posting/page/views/group-pages/group-list.tsx:10-20 and group-page.tsx:35-36
6. Change groups from the server: GroupTagger, GroupingChecker, GroupChanger, GroupingRoutes and AlbumPhotoRoutes (Posting, new).
   - src/posting/server/routes/post-services.ts:8-16, and src/posting/testUtils/fake-post-services.ts
   - src/posting/wiring/posting-server-factory.ts:19-26 and 47-51, and post-services-factory.ts:23-30 and 43-51
7. Add the page of loose photos: the bar, the grid, the large view and the menu's "Look closer".
   - src/shared/photo-grid/menu/photo-menu-target.ts:3-16, and the two tests of culling in [2-shared-and-rules.md](interfaces/2-shared-and-rules.md#shared-the-grid)
   - src/posting/page/views/page-bar.tsx:3-16, app.tsx:20-44, src/posting/page/hooks/use-address.ts:3-18 and src/posting/page/main.tsx:6-7
   - src/posting/page/views/group-pages/tests/groups-page.test.tsx:17-27, the links of the bar
8. Group from the page: useGrouping, GroupingNotice, GroupDialog and the rest of GroupingMenu (Posting, new).
   - src/posting/page/hooks/use-posts.ts:7-26
   - src/posting/page/views/group-pages/groups-page.tsx:22, and its test:115
9. Take photos out on a group's page: useGroupPhotos and GroupEditor (Posting, new).
   - src/posting/page/views/group-pages/group-page.tsx:20-51, with its test:141, group-photos.tsx:20-50 and photo-card.tsx:30-50
10. Change the docs, as below. The project's sections go in a commit of their own.

## Trying It

After commit 9, open the page against a made-up Immich: a small Bun script outside the repo. It answers what [Groups and captions](../../2-groups-and-captions/2-design/3-tasks-and-docs.md) lists, and the three calls that change tags. It keeps its tags in memory, and holds 300 photos over four months. The [tasks](../../1-connecting-pixelfed/2-design/5-tasks.md) of Connecting Pixelfed say how to keep clear of the user's container.

- Compare each view with the [wireframes](wireframes/1-index.md).
- Group ten photos from the middle of the grid: the place stays.
- Open the large view from the middle, go ten photos on and close it: the grid shows the last one.
- Let the script fail after it tagged half the photos, refuse one photo, and answer 403: compare each with [the table](3-tagging.md#when-it-stops-half-way).

## docs/user/posting/index.md

Step 1 of "Setting It Up" becomes:

```markdown
1. In Immich, create a second API key with only album.read, asset.read, asset.view, tag.read, tag.create and tag.asset. It can tag photos, but cannot edit or delete one. Without the last two, you tag photos in Immich or Lightroom instead.
```

In "Choosing What to Post", the numbered steps and the bullet on the title become:

```markdown
1. Choose an album under Groups. Photos outside it are never shown, whatever their tags.
2. Open Ungrouped, which shows every photo of the album that is in no group yet. Click the photos of one post, or click the first and hold Shift for the last.
3. Press G and type a title, such as Lisbon trams. Cullgull tags the photos cullgull/2026-12/lisbon-trams in Immich.
4. Open the group under Groups to write its caption.

- You can also tag photos in Immich or Lightroom yourself, with cullgull, a year and month, and a title. Then press "Refresh".
- Right-click a photo to add it to a group there is, or to look closer. Press ? to list the keys.
- "Undo", or Z, takes the tag off again. It works for the latest grouping, until you reload the page.
- To take photos out of a group, open its page, click them and press U.
- The title is a label for you, and is not sent. Rename the tag in Immich before publishing if you like. The title and the caption stay.
- A tag you used before brings its caption and alt text back.
- If Immich fails half-way, the page shows the photos that did get the tag in their group. Group the others again.
```

The other bullets stay. Under "What Is Kept", the first row's Holds becomes: The account, with its access encrypted, your titles, captions and alt text, and a list of the album's photos.

## Other Docs

- README.md:57, the row on posting: album.read, asset.read, asset.view, tag.read, and tag.create and tag.asset to group photos on the page.
- .env.example:20: "README.md lists the permissions it needs."
- docs/user/4-keyboard-shortcuts.md, at the end: "On the Posts page, Ungrouped and the page of a group have keys of their own. Press ? there to list them."
- AGENTS.md needs no change: no package is added to those that run in Bun alone.

## The Project's Architecture

- 1-architecture.md:49: "Of posting, the sign-in to Pixelfed and the groups with their text are built, and so is making groups from loose photos." The sentence on Mistral stays.
- 3-containers.md:68: "Partly built: the Posts page and the database hold the Pixelfed account, the album with its photos, and the groups with their titles and text."
- 3-containers.md:18 and 40: "Browser Storage [Culling]" becomes "Browser Storage [Culling, Posting]", and an arrow PostsPage -->|"localStorage"| BrowserStorage follows the one of CullingPage. Each page keeps its own, since the browser keeps them apart by address.
- 4-components.md:70: the last sentence of the bullet on grouping from the Ungrouped page, "That part is not built.", goes
