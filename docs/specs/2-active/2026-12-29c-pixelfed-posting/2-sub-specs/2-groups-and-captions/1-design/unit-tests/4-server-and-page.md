---
created: 2026-12-29
updated: 2026-12-31
---

# Unit Tests: Server and Page

## Table of Contents

1. [AlbumChoiceRepository.find and save](#albumchoicerepositoryfind-and-save)
2. [LimitsRefresher.refresh and AccountRepository.saveLimits](#limitsrefresherrefresh-and-accountrepositorysavelimits)
3. [PostsViewReader.read and listKeys](#postsviewreaderread-and-listkeys)
4. [PostRoutes.routes and PhotoRoutes.routes](#postroutesroutes-and-photoroutesroutes)
5. [PhotoFileName.build](#photofilenamebuild)
6. [PostingServerFactory.build](#postingserverfactorybuild)
7. [PostingSchema.migrate](#postingschemamigrate)
8. [Page](#page)

## AlbumChoiceRepository.find and save

Test file: src/posting/groups/tests/album-choice-repository.test.ts

```text
nothing saved: find returns null
second album saved: replaces the first, stray tags included
```

## LimitsRefresher.refresh and AccountRepository.saveLimits

Test file: src/posting/accounts/tests/limits-refresher.test.ts

```text
server gives new limits: the account has them, and its token still opens
server fails: returns the error, and the limits stay
no account: returns null, and asks nothing
```

## PostsViewReader.read and listKeys

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts

```text
no account: limits are null, with no groups
account and album: gives each group without cullgull/ in its name, a key per photo, and the stray tags
video: has a null key
listKeys: holds the key of every photo and no video
```

## PostRoutes.routes and PhotoRoutes.routes

Test files: src/posting/server/routes/tests/post-routes.test.ts and photo-routes.test.ts

```text
GET /api/albums and GET /api/posts: return what their readers give
PUT /api/album: chooses it and returns the view; BadRequest without an ID and a name
POST /api/refresh
  returns the view, logs the counts, and deletes the unused files
  warns in the view and the log when the limits were not read
PUT caption and alt text: save it and answer 204; BadRequest when it is not text
GET /api/photos/{key}
  returns the file, named after its group and position
  answers 404 for a key of no photo in view
```

## PhotoFileName.build

Test file: src/posting/server/routes/tests/photo-file-name.test.ts

```text
2026-12/lisbon-trams, 1: gives 2026-12-lisbon-trams-1.jpg
a title in Japanese: gives a name of plain characters
```

## PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts. One case is new: GET /api/posts on an empty database gives no album and no groups.

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts

```text
database at version 1 holding an account: gains the new tables and keeps the account
```

## Page

Test files: src/posting/page-api/tests/posts-api.test.ts, src/posting/page/views/tests/app-groups.test.tsx, and in src/posting/page/hooks/tests use-posts.test.ts, use-albums.test.ts, use-photo-failure.test.ts and use-saved-text.test.ts

```text
PostsApi
  each new method calls its route, and the two saves set keepalive
  getPhotoUrl gives the picture's path
  readPhotoFailure gives the server's message, and null when the picture answers
useAlbums
  gives the albums, or why they could not be read
usePhotoFailure
  asks for the reason only once a picture has failed
useSavedText
  saves once, half a second after the last key
  saves at once on leaving the box, and when the page is hidden
  says why a save failed, and saves again on the next key
  takes the server's text when another group is shown
usePosts
  shows the first group, and keeps the one shown through a refresh
  keeps the groups on screen when a refresh fails
App
  no account yet: shows neither the album nor groups
  no album chosen: "Refresh" is disabled
  album list fails: shows why, with the saved groups
  album chosen: shows its groups, and the photos of the one clicked
  photos with a month and no title: says how many, and how to tag them
  caption typed: counts its characters, and shows each problem as it appears
  more photos than the server takes: marks each that will not be sent
  prepared picture fails to load: shows why
```
