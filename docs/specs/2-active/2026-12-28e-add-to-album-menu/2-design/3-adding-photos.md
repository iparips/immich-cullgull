---
created: 2026-12-28
updated: 2026-12-28
---

# Adding Photos

## Table of Contents

1. [Which Albums Are Offered](#which-albums-are-offered)
2. [The Last Album](#the-last-album)
3. [Adding To An Album That Exists](#adding-to-an-album-that-exists)
4. [Making A New Album](#making-a-new-album)
5. [When Immich Refuses The Whole Request](#when-immich-refuses-the-whole-request)
6. [What The Page Says](#what-the-page-says)
7. [The Names Under Each Photo](#the-names-under-each-photo)

## Which Albums Are Offered

The menu has its own request, GET /api/addable-albums, answered with AddableAlbums (new). The album picker's list stays as it is.

Immich lists every member of an album with a role, but not which of them the key belongs to. Asking who that is needs a further permission, user.read. AlbumReader.listAddable (new) finds out without it, from two requests that need only album.read:

1. GET /api/albums?isOwned=true gives the user's own albums. All are offered. Their owner is the user, so that member's ID is the user's.
2. GET /api/albums?isOwned=false gives the albums shared with the user. One is left out when the user's role in it is viewer.

A user who owns no album has no ID to find. A shared album is then left out only when every member but its owner is a viewer. If one is offered wrongly, the add fails and says so.

The position in Immich's list of members cannot stand in for the ID. Its documentation puts the user second, but its query sorts by role first.

## The Last Album

LastAlbumRepository (new) keeps one album ID in state/last-album.txt, on a line of its own. PhotoIdRepository does not fit, since it only ever appends.

- Written by AlbumAdder (new) once Immich answers, and only when at least one photo was added. This covers a new album too.
- Not written when the add fails, or when every photo was in the album already or refused.
- Read each time the menu opens, so a restart changes nothing, and two open tabs agree.
- If writing fails, the photos are still added. The outcome carries the cause, the server logs it, and the page says that the album was not remembered.
- An empty or damaged file matches no album, so it counts as none. A file that is there but cannot be read fails the request, and the menu says so.

### Which Album Shows At The Top

AlbumMenuList (new) decides. It first leaves out the album that is open. Then the top album is:

1. The remembered one, if it is among those left.
2. Otherwise, the one Immich updated last.

| The remembered album    | At the top                  | The file                                                  |
|-------------------------|-----------------------------|-----------------------------------------------------------|
| Is in the list          | That album                  | Unchanged                                                 |
| Is the one open         | The one Immich updated last | Unchanged, so it is at the top again from any other album |
| Was deleted in Immich   | The one Immich updated last | Unchanged until the next add                              |
| Is now only for viewing | The one Immich updated last | Unchanged, so it returns if the user may add to it again  |
| Was never written       | The one Immich updated last | None until the first add                                  |

The top album is chosen before the search narrows the list. A search that does not match it hides it, and no other album takes its place.

A menu opened while an add is still running shows the album that was at the top before it.

## Adding To An Album That Exists

AlbumWriter.addPhotos (new) sends PUT /api/albums/{id}/assets, which needs albumAsset.create. Immich answers for each photo:

- Added.
- Refused as "duplicate", which the page reports as in the album already.
- Refused as "no_permission". Immich also gives this for a photo that no longer exists, so the page's words cover both.
- Its API lists three more reasons, which v4.0.1 never gives here. The page shows them as Immich wrote them.

## Making A New Album

One request makes the album with the photos in it: POST /api/albums, with assetIds. It needs album.create alone.

The other way is to make an empty album and then add to it. That gives a reason for each refusal, but leaves an empty album behind whenever the second request fails. A key without albumAsset.create would do that every time.

Immich answers with the album's photo count. When it is short, the page says how many photos were refused, but cannot say which or why. The new album's name then shows under all of them until the page is reloaded. "Also in" warns which albums a delete would affect, so a name too many is safer than one too few.

Two albums may share a name, as Immich allows. A name is trimmed first.

## When Immich Refuses The Whole Request

AlbumWriter turns three answers into words the user can act on. Any other error passes unchanged. The status is kept, so the server's log and its 502 answer work as they do today.

| Status     | When               | Message                                                        |
|------------|--------------------|----------------------------------------------------------------|
| 403        | Adding to an album | The API key lacks albumAsset.create.                           |
| 403        | Making an album    | The API key lacks album.create.                                |
| 400 or 404 | Adding to an album | The album is gone from Immich, or you may no longer add to it. |

Immich v4.0.1 answers 403 on these paths only for a key without the permission. It answers 400 for a missing album and for one the user may only view.

## What The Page Says

AlbumAddReport (new) writes one message. Sentences with a count of zero are left out.

- 3 photos added to "Beach". 2 photos already in it.
- Nothing was added to "Beach". 5 photos already in it.
- Immich refused 1 photo, which is gone or not yours to share.
- Immich refused 1 photo without saying why.
- Immich refused 1 photo: validation.
- The page could not remember this album for next time.

A request that fails reads:

- The photos were not added to "Beach". The API key lacks albumAsset.create.
- The album "Beach" was not made. The API key lacks album.create.

SessionAlbumAdder (new) clears the message as an add starts, then uses CullSessionRepository.addToMessage. A delete that ends meanwhile keeps its own message. Adding neither sets isMoving nor waits for it: the photos stay where they are, and either order leaves Immich the same.

## The Names Under Each Photo

CullSessionRepository keeps every add since the album opened, as AddedAlbums (new). AddedAlbums.mergeInto adds those names to the ones read from Immich, on two occasions:

- After an add, when the names are already read. "Also in" shows the album at once.
- When the names arrive. This keeps a name added while they were being read. Until then they stay null, so deleting still waits for them.

A name already there is not repeated, since a read under way may have seen the add. Photos not touched keep the same array, so only the changed cells are drawn again.
