---
created: 2026-12-29
updated: 2027-01-01
---

# Prepared Photos, Captions and Alt Text

## Preparing A Photo

PhotoPreparer (Posting, new) turns Immich's preview into the file to send:

1. Read size=preview, with edited=true for a photo edited in Immich.
2. Turn it upright, convert it to sRGB and embed that profile. Immich's previews are in Display P3 by default, so skipping this would shift the colours.
3. Write camera, lens, aperture, shutter, ISO and focal length into it, each only when Immich knows it. sharp drops everything else that was in the file.
4. Save as JPEG at quality 90. If that is over the server's size limit, try 80, 70, then 60.

A trial with sharp 0.35.6 used a Display P3 picture holding a place, a name, a serial number, a time and a copyright. The file it gave had none of them. What sharp adds by itself is the resolution, the pixel size and an upright orientation. With no camera details to write, it gives a file with no EXIF at all.

The file is saved under a key: a SHA-256 of the photo's ID, its picture version, its camera details, the size limit and a recipe number. The page asks for it by that key, and publishing will send the file with the same key. What the user sees is then byte for byte what is sent.

- The picture version is Immich's thumbhash, plus the time of the last change for an edited photo. A new crop therefore gives a new key.
- "Refresh" deletes the files no group uses any more.
- Immich answers 404 for a photo whose preview it has not made yet. The page then says, in the picture's place, "Immich has no preview of {file name} yet. Reload the page in a while."
- Preparing goes on when the page is closed, since the file is kept.

Other refusals say:

- Still over the limit at quality 60: "{file name} is too large for this server, even at the lowest quality."
- "Refresh" with no album chosen: "Choose an album first."
- A group or photo no longer in the database: "This photo or group is no longer here. Reload the page."

## Captions And Alt Text

- Text is saved half a second after the last key. It is saved at once on leaving the box or the group's page, and when the browser's page is closed or hidden. The page says "Saved", or why it was not.
- What was typed stays on screen until the page is reloaded, whatever a refresh brings. A refresh can take seconds, and the user may type meanwhile.
- With the page open in two tabs, the last change is the one saved.
- Characters are counted as Pixelfed counts them: by code point, so an emoji of one code point is one.
- When a caption has a < directly before another character, the page says under it: "Pixelfed removes anything that looks like an HTML tag, from a < with no space after it."

## What Stops A Group

PostChecker (Posting, new) holds the rules for what may be published. The page runs it on each keystroke, and the server will run it again before publishing:

| Problem                                       | Message                                                                                       |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------|
| No photo, since every one is a video          | This group has no photo to send.                                                              |
| No caption, or only spaces                    | Write a caption.                                                                              |
| Caption over the limit                        | The caption is {n} characters over the server's limit.                                        |
| Alt text over the limit, on a photo that goes | The alt text of {file name} is {n} characters over the server's limit.                        |
| A photo has another group's tag               | {file name} is also tagged {tag}. Tag it {the tag of this group} alone, then press "Refresh". |

- For one character over, the messages say "1 character".
- Two other tags are joined by "and", and more by commas with "and" before the last.
- Another group's tag is one that fits the shape, or lies under one that does. Of a tag and its parent, only the deeper is named. A tag such as cullgull/2026-12 does no harm.
- The last problem counts for every photo, those past the server's limit included.

Every problem is listed above the photos. More photos than the server takes is no problem. The first ones in order go, and each of the rest says "Will not be sent: the server takes {n} photos.", or "1 photo".

Every group here is unpublished. Once [Publishing](../../3-publishing/index.md) is built, a published group's tag no longer counts, so it leaves those out where PostsViewReader (Posting, new) fills in the other tags.
