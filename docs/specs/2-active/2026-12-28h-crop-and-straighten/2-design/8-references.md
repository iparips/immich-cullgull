---
created: 2026-12-28
updated: 2026-12-28
---

# References

Line numbers are those of commit dd7a95b. Test files are named in [the test plan](unit-tests/01-index.md).

- [Requirements](../1-requirements/1-requirements.md) and [their decisions](../1-requirements/decisions/1-index.md) - D1 to D5
- [Immich's thumbnail service](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/asset-media.service.ts) - how a full-size request is redirected
- [Immich's media service](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/media.service.ts) - the job that redraws an edited photo
- [Immich's metadata service](https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/metadata.service.ts) - which tags of a new file it reads

## The View Of One Photo

- src/page/views/album-screen.tsx:66-80 - ShownView, with the key of the view of one photo, and what it is given
- src/page/hooks/use-screen.ts:28-54 - finds the view of the address, and what the grid starts from
- src/page/hooks/use-grid-place.ts:14-27 - the selection the grid starts with
- src/page/address/album-address.ts:50-61 - gains AlbumAddress.replacePhotos
- src/page/hooks/address/use-missing-view.ts - shows the next photo when one has gone, and needs no change
- src/page/hooks/photo/photo-actions.ts:13-17 and 72-84 - PhotoScreens, and the shortcuts
- src/page/hooks/photo/use-photo-view.ts:15-24 - builds PhotoActions
- src/page/views/photo/photo-toolbar.tsx:49 - the Commit section, whose children come after its buttons
- src/page/views/sections/control-section.tsx:4 - the kinds of section
- src/page/hooks/shortcuts/use-shortcuts.ts:55 - what counts as typing
- src/page/hooks/shortcuts/undo-shortcut.ts:6 - the label of Undo
- src/page/main.tsx - imports the styles
- src/page/styles.css:451-455 - the colours of the Commit section

## The Session

- src/page/session/cull-session.ts:7-27 and 30-60 - what the session holds, and its changes
- src/page/session/cull-session-repository.ts:9-22 - the session before an album is read
- src/page/session/cull-session-factory.ts:22 and 84-101 - builds the mark changes and Undo
- src/page/session/undo/undo-history.ts:6, 13-20 and 35-39 - the kinds of step, their names, and dropping one
- src/page/session/undo/undo-blocker.ts:9-15 - when Undo waits
- src/page/session/undo/session-undoer.ts:10-26 - takes back the last step
- src/page/session/albums/album-change.ts - shows an album a photo has joined
- src/culling/cull-state.ts:39-44 - sorts the photos and groups
- src/culling/photo-group.ts:14-21 - PhotoGroup.remove, beside which PhotoGroup.replacePhoto goes

## The Server

- src/immich/immich-request-sender.ts:19-50 - sends JSON only, and drops Immich's reason
- src/immich/immich-error.ts:3-9 - gains the reason
- src/immich/image-reader.ts:14-23 - reads a picture
- src/immich/asset-searcher.ts:13-25 and 50-65 - builds a Photo from Immich's answer
- src/immich/archive-repository.ts:24-31 - archives and unarchives
- src/immich/albums/album-reader.ts:89-92 - who may add to an album
- src/server/mark-repository.ts - MarkRepository.setMark, used as it is
- src/server/page-server.ts:46 - answers a refusal with 409
- src/server/answer-logger.ts:17-29 - logs what the routes did
- src/server/routes/route.ts:12-28 and src/server/routes/api-routes.ts:14-20 - the services and the list of routes
- src/main.ts:47-61 and 91-110 - builds the services
- src/page-api/page-api.ts:57-59 and 86-88 - Undo, and a picture's address
- src/wire/models/photo.ts - the photo as the page knows it

## Exports, Helpers And Docs

- The index.ts of src/concurrency, src/culling, src/immich, src/server and src/wiring - gain the new classes
- src/testUtils/a-photo.ts, a-page-api.ts and a-cull-session.ts, and src/server/tests/fakes.ts - gain the new fields and mocks
- package.json, AGENTS.md, README.md and docs/user pages 1, 2, 4, 5 and 9 - per [6-tasks.md](6-tasks.md)
