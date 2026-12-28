---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Reading In Immich

All in the node environment. aFakeSender in src/immich/tests/fakes.ts gains a spy on sendForm.

## ImmichRequestSender

Test file: src/immich/tests/immich-request-sender.test.ts

### sendJson

```text
on a refusal, read the answer's message, a text or a list, into ImmichError.reason
```

```text
Immich refuses with a message
  throws an ImmichError with that reason, and the same message as before
Immich refuses with a list of messages
  joins them into the reason
Immich refuses with no JSON
  throws with no reason
```

### sendForm

```text
POST the form with the key and no content type, then read the JSON
```

```text
sends the form with the key alone in the headers, and returns the JSON
```

## ImageReader.readWholePicture

Test file: src/immich/tests/image-reader.test.ts. A test gives Response its url with Object.defineProperty, since a built one has none.

```text
answer = ImmichRequestSender.fetchImage(size=fullsize)
if its url has size=preview: null
if the path of its url ends in /original, whatever follows a ?, or the photo is not edited: its bytes
cropped = ImmichRequestSender.fetchImage(size=fullsize, edited=true)
if both ETags are the same, or one is missing: null
else its bytes
```

```text
redirected to the original file, at an address ending in "original?"
  returns its bytes, for an edited photo too, with one request
redirected to the preview
  returns null
answered at the address asked for
  for an unedited photo
    returns its bytes
  for an edited photo with another ETag on the cropped picture
    returns the first one's bytes
  for an edited photo with the same ETag on both, or with none
    returns null
```

## PhotoBuilder.build

Test file: src/immich/tests/asset-searcher.test.ts, whose cases cover it through AssetSearcher.findPhotos.

```text
as today, and pictureVersion = updatedAt when isEdited, else null
```

```text
an edited photo has updatedAt as its pictureVersion
an unedited photo has null
```

## AssetReader.read

Test file: src/immich/assets/tests/asset-reader.test.ts (new)

```text
GET /api/assets/ID, then as interfaces/04-reading-in-immich.md says
```

```text
returns every detail of a photo
orientation 6
  swaps the sides of wholeSize
no size in the exif
  gives wholeSize as null
no thumbhash
  is not ready
a GIF, an SVG, and an equirectangular photo
  is uncroppable
livePhotoVideoId is set
  is a live photo
```
