---
created: 2026-12-29
updated: 2027-01-01
---

# Unit Tests: Photos and Rules

## Table of Contents

1. [CameraExif.build](#cameraexifbuild)
2. [PhotoRecipe.buildKey](#photorecipebuildkey)
3. [PhotoPreparer.prepare](#photopreparerprepare)
4. [PreparedPhotoRepository.read, save and deleteAllBut](#preparedphotorepositoryread-save-and-deleteallbut)
5. [PreparedPhotoReader.read](#preparedphotoreaderread)
6. [CharacterCount.count](#charactercountcount)
7. [PostChecker.findProblems, listSentPhotos and looksLikeHtml](#postcheckerfindproblems-listsentphotos-and-lookslikehtml)

## CameraExif.build

Test file: src/posting/photos/tests/camera-exif.test.ts

```text
all six details: names each in its group
exposure 1/250 stays; 0.5 becomes 500/1000; other text is left out
empty make: is left out
nothing known: returns null
```

## PhotoRecipe.buildKey

Test file: src/posting/photos/tests/photo-recipe.test.ts

```text
same photo and limit: the same key
another version, camera or limit: another key
another file name or other tag: the same key
```

## PhotoPreparer.prepare

Test file: src/posting/photos/tests/photo-preparer.test.ts. It runs the real sharp on small pictures made in the test, as photo-leveller.test.ts does. ImageReader (Shared) is a fake.

```text
bytes = preview; upright, sRGB, camera details, JPEG at 90
while over maxBytes: 80, 70, 60, then refuse
```

```text
Display P3 preview holding a place, a time, a name and a serial number
  gives an sRGB JPEG whose EXIF names the camera and none of those
preview with an orientation
  turns the pixels, and says upright
photo with no camera details
  gives a file with no EXIF
edited photo
  asks Immich for the edited preview
Immich answers 404
  throws ImmichError, saying there is no preview of that file yet
file over the limit at quality 90
  gives one within it
file over the limit at quality 60
  throws PostingRefusal
```

## PreparedPhotoRepository.read, save and deleteAllBut

Test file: src/posting/photos/tests/prepared-photo-repository.test.ts, in a temporary folder.

```text
key never saved: read returns null
file saved: read returns the same bytes
deleteAllBut: keeps the files named and deletes the rest
folder missing: deleteAllBut does nothing, and save makes it
```

## PreparedPhotoReader.read

Test file: src/posting/photos/tests/prepared-photo-reader.test.ts

```text
file on disk: returns it, asking Immich for nothing
no file: prepares, saves and returns it
```

## CharacterCount.count

Test file: src/posting/rules/tests/character-count.test.ts

```text
an emoji of one code point is one
```

## PostChecker.findProblems, listSentPhotos and looksLikeHtml

Test file: src/posting/rules/tests/post-checker.test.ts

```text
findProblems
  group in order: none
  caption at the limit exactly: none
  each row of the problem table: its message
  one character over: says 1 character
  photo with two other tags: names both, joined by and
  videos alone, with no caption: no photo to send comes before the caption
  long alt text on a photo past the server's limit: none
  two groups on a photo past the server's limit: still a problem
  more photos than the server takes: none
listSentPhotos
  more photos than the server takes: gives the first ones
  fewer: gives them all
looksLikeHtml
  true for "a <b> c" and "I <3 trams", false for "a < b"
```

PHP, which Pixelfed runs on, takes any < that white space does not follow as the start of a tag. It would strip "<3 trams" too.
