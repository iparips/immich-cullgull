---
created: 2026-12-29
updated: 2027-01-01
---

# Unit Tests: Server

## Table of Contents

1. [PostingSchema.migrate](#postingschemamigrate)
2. [PostsViewReader.read, findPhoto and listKeys](#postsviewreaderread-findphoto-and-listkeys)
3. [PostRoutes.routes and PhotoRoutes.routes](#postroutesroutes-and-photoroutesroutes)
4. [PhotoFileName.build](#photofilenamebuild)
5. [PostingServerFactory.build](#postingserverfactorybuild)

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts. Its first case now expects the five tables and version 2. The new case writes the two tables of version 1 out in full and sets user_version to 1, since nothing exports the migrations.

```text
database at version 1 holding an account: gains the new tables and keeps the account
```

## PostsViewReader.read, findPhoto and listKeys

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts

```text
read
  no account: limits are null, with no groups
  no album chosen: album and time are null, and the tag's shape and example are there
  account and album: gives each group its short name and its tag, a key per photo, its video count, and the stray tags
  with areLimitsOld: warns, naming the host; without it: no warning
findPhoto
  key of the second photo of a group: gives it, the group's name, position 2 and the size limit
  key of no photo in view: null
listKeys: holds the key of every photo in view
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

PUT /api/album and POST /api/refresh share what follows the reading, so its cases are written once, on the second.

## PhotoFileName.build

Test file: src/posting/server/routes/tests/photo-file-name.test.ts

```text
2026-12/lisbon-trams, 1: gives 2026-12-lisbon-trams-1.jpg
a title in Japanese: gives a name of plain characters
```

## PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts. It covers PostServicesFactory.build too.

```text
GET /api/posts on an empty database: gives no album and no groups
GET /api/albums: asks the Immich of PostingConfig, with its key
```
