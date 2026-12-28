---
created: 2026-12-28
updated: 2026-12-28
---

# Culling Rules And Favourites On The Server

## CullAlbum

### getListedPhotos

```text
getListedPhotos(filter, shownId, year)
  [y] all -> the year's photos, as the same array
  [y] unpicked -> those neither picked nor marked to archive
  [y] picked -> the picked
  [y] the photo shown -> listed, though it fails the filter
```

- cull-album.test.ts: lists the photos of the filter all, unpicked, picked
- cull-album.test.ts: lists the photo shown among the others, though it fails the filter
- cull-album.test.ts: gives the same array for all after a mark, so that the grid is not listed again

Gaps: none.

### setFavourite

```text
setFavourite(photoId, isFavourite)
  [y] the photo -> changed
  [y] any other photo, and every mark -> left alone
```

- cull-album.test.ts: changes one photo alone in setFavourite, and leaves the marks

Gaps: none.

## CullState

### replaceCurrentGroup

```text
replaceCurrentGroup(group)
  empty -> drops the group
    [y] another follows -> selects it
    [y] none follows -> selects none
  [y] not empty -> replaces the current group alone
```

- cull-state.test.ts: drops it and selects the next
- cull-state.test.ts: drops it and selects none after the last
- cull-state.test.ts: changes only the current group on replaceCurrentGroup

Gaps: none.

### findGroupToOpen

```text
findGroupToOpen(photoId)
  [y] a group is selected -> that one
  [y] no groups -> null
  [y] no photo -> the first group
  [y] the photo is in a group -> that one
  [y] a group starts after the photo -> that one
  [y] none starts after it -> the first group
```

- cull-state.test.ts: six cases, one for each branch, each starting with "finds"

Gaps: none.

## GroupRest.buildTrashRequest

No branches.

- group-rest.test.ts: trashes the unmarked and the culled, names the pick, and archives nothing

## FavouriteRepository.setFavourite

No branches.

- favourite-repository.test.ts: sends isFavourite true, and false, for the photo from setFavourite

## PhotoRoutes.setFavourite

```text
setFavourite(request, id)
  [y] the ID is no UUID -> 400
  [y] isFavourite is no boolean -> 400
  [y] otherwise -> FavouriteRepository.setFavourite, then 204
```

- api-routes.test.ts: makes a photo a favourite: true, false
- api-routes.test.ts: answers 400 and calls nothing for PUT /api/favourites, with a bad ID and with a bad value

Gaps: none.

## PageApi.setFavourite

No branches.

- page-api.test.ts: sends isFavourite from setFavourite
