---
created: 2026-12-29
updated: 2026-12-31
---

# Prepared Photos, Captions and Alt Text

## Preparing A Photo

PhotoPreparer (Posting, new) turns Immich's preview into the file to send:

1. Read size=preview, with edited=true for a photo edited in Immich.
2. Turn it upright, convert it to sRGB and embed that profile. Immich's previews are in Display P3 by default, so skipping this would shift the colours.
3. Write camera, lens, aperture, shutter, ISO and focal length into it, each only when Immich knows it. sharp drops everything else that was in the file.
4. Save as JPEG at quality 90. If that is over the server's size limit, try 80, 70, then 60.

A trial with sharp 0.35.6 on a Display P3 picture holding a place, a name and a copyright gave a file with none of the three. What sharp adds by itself is the resolution, the pixel size and an upright orientation.

The file is saved under a key: a SHA-256 of the photo's ID, its picture version, its camera details, the size limit and a recipe number. The page asks for it by that key, and publishing will send the file with the same key. What the user sees is then byte for byte what is sent.

- The picture version is Immich's thumbhash, plus the time of the last change for an edited photo. A new crop therefore gives a new key.
- Refresh deletes the files no group uses any more.
- A photo with no preview yet shows Immich's message in its place.

Other refusals say:

- Still over the limit at quality 60: "{file name} is too large for this server, even at the lowest quality."
- "Refresh" with no album chosen: "Choose an album first."
- A group or photo no longer in the database: "This photo or group is no longer here. Reload the page."

## Captions And Alt Text

- Text is saved half a second after the last key, on leaving the box, and when the page is closed or hidden. The page says "Saved" or why it was not.
- Characters are counted as Pixelfed counts them: by code point, so an emoji of one code point is one.
- When a caption has a < directly before another character, the page says under it: "Pixelfed removes anything that looks like an HTML tag, from a < with no space after it."
- With the page open in two tabs, the last change wins.

PostChecker (Posting, new) holds the rules for what may be published. The page runs it on each keystroke, and the server will run it again before publishing:

| Problem                                 | Message                                                                                       |
|-----------------------------------------|-----------------------------------------------------------------------------------------------|
| No caption, or only spaces              | Write a caption.                                                                              |
| Caption over the limit                  | The caption is {n} characters over the server's limit.                                        |
| Alt text over the limit                 | The alt text of {file name} is {n} characters over the server's limit.                        |
| The group holds a video                 | {file name} is a video. Take the tag off it, then press "Refresh".                            |
| A photo has another tag under cullgull/ | {file name} is also tagged {tag}. Tag it {the tag of this group} alone, then press "Refresh". |

Every problem of the group shown is listed above its photos. In the list of groups, the line under a name gives the number of photos, and turns orange when a photo stops the group: "{n} photos, one is a video" or "{n} photos, one has two tags". For more than one it says "{m} are videos" or "{m} have two tags". Both kinds are joined by "and". A missing caption does not colour it.

More photos than the server takes is no problem. The first ones in order go, and each of the rest says "Will not be sent: the server takes {n} photos."
