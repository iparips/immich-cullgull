---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Server

## Table of Contents

1. [PostingSchema.migrate](#postingschemamigrate)
2. [PostsViewReader.read](#postsviewreaderread)
3. [GroupingRoutes](#groupingroutes)
4. [TaggingProblem.describe](#taggingproblemdescribe)
5. [AlbumPhotoRoutes](#albumphotoroutes)
6. [PostingServerFactory.build](#postingserverfactorybuild)

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts. The version becomes 4, and album_photo joins the two lists of tables.

```text
database at version 3 with a post: keeps the post and its caption, with no title
```

## PostsViewReader.read

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts

```text
gives the loose photos, and each group's title
no account: gives no loose photo
```

## GroupingRoutes

Test file: src/posting/server/routes/tests/grouping-routes.test.ts

```text
POST /api/posts
  makes the group, and answers with the view, the post's ID and the changed IDs
  title, slug or assetIds is missing: throws BadRequest
  assetIds is empty: throws BadRequest
each other route: calls its own method with the post's ID and the photos
Immich refused a photo: the problem names its file
Immich failed
  answers 200 with the problem, and warns with the status
album not read: warns
changed: logs the action, the post's ID and both counts, with no name
PostingRefusal from GroupChanger: passes through
```

## TaggingProblem.describe

Test file: src/posting/server/routes/tests/tagging-problem.test.ts

```text
all went well: returns null
403 with a reason: names the permission
403 without one: names both
another failure: says some photos may have changed
two refused: names both
five refused: names three, and says 2 more
nothing changed: says so
album not read, photos changed: says to press "Refresh"
failure and album not read: gives both sentences
```

## AlbumPhotoRoutes

Test file: src/posting/server/routes/tests/album-photo-routes.test.ts

```text
photo of the album: returns Immich's picture, with its two headers and no other
edited photo: asks for the edited picture
photo not in the album: answers 404, and asks Immich for nothing
```

## PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts

```text
POST /api/posts for a photo of a saved album: calls Immich to make the tag, and tags the photo
```

fetchFn answers by path, as Immich does: the album holds one photo, and no tag exists until PUT /api/tags. With no Pixelfed account the view holds no group, so the case reads changedIds in the answer, and the group from a PostRepository (Posting) over the same database. It covers PostServicesFactory (Posting) too.
