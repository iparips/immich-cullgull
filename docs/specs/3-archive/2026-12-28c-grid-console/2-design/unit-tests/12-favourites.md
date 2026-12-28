---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Favourites

## Table of Contents

1. [FavouriteRepository.setFavourite](#favouriterepositorysetfavourite)
2. [PhotoRoutes, On Favourites](#photoroutes-on-favourites)
3. [PageApi.setFavourite](#pageapisetfavourite)
4. [CullAlbum.setFavourite And CullAlbum.isFavourite](#cullalbumsetfavourite-and-cullalbumisfavourite)
5. [MarkSaver.toggleFavourite](#marksavertogglefavourite)
6. [CullSessionFactory, On Favourites](#cullsessionfactory-on-favourites)
7. [The Views, On Favourites](#the-views-on-favourites)

## FavouriteRepository.setFavourite

Test file: src/immich/tests/favourite-repository.test.ts, renamed

```text
sends one PATCH /api/assets with the ID and isFavorite
```

## PhotoRoutes, On Favourites

Test file: src/server/routes/tests/api-routes.test.ts

```text
PUT /api/favourites/:id
  passes on the photo and isFavourite, and answers 204
  answers 400 when isFavourite is not a boolean, and changes nothing
```

The check of the ID joins the present cases on IDs that are not valid.

## PageApi.setFavourite

Test file: src/page-api/tests/page-api.test.ts

```text
puts isFavourite to the photo's address
```

## CullAlbum.setFavourite And CullAlbum.isFavourite

Test file: src/culling/tests/cull-album.test.ts

```text
setFavourite changes that photo alone, and leaves the marks
```

CullAlbum.isFavourite is covered by that case and the present ones on CullAlbum.getToggledMark.

## MarkSaver.toggleFavourite

Test file: src/page/session/tests/mark-saver.test.ts

```text
moving: nothing
now a favourite: mark = picked. Otherwise the mark stays
save: setMark picked when the new mark is picked, then setFavourite
failure: back to what Immich holds, with the message
```

```text
a culled photo
  shows as a favourite and picked at once, and saves the pick before the favourite
a favourite that is picked
  stays picked, and saves the pick before the favourite
a favourite marked to archive
  saves the favourite alone
Immich refuses the favourite, having saved the pick
  goes back to not being a favourite, stays picked and says why
the pick is taken off before the favourite is saved
  sends the changes in the order made
photos are moving
  changes nothing
```

## CullSessionFactory, On Favourites

Test file: src/page/session/tests/cull-session-factory.test.ts

```text
toggleFavourite changes the favourite of the photo given
```

## The Views, On Favourites

Test files: photo-view.test.tsx, compare-view.test.tsx and photo-tile.test.tsx

```text
one photo
  F and the menu's button change its favourite, and the button shows it pressed
side by side
  F and the menu's button change the focused photo's favourite
  the star button on a photo changes that photo's favourite
a tile without mark buttons
  shows the star of a favourite, and no star button
```
