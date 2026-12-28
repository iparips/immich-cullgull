---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Reading Screenshots

All in new files under src/server/weekly-picks/tests.

## WebAddress

### findFull

Test file: web-address.test.ts

```text
empty, or holds white space, "...", "…" or "›" -> null
add https:// when there is no scheme
not http or https, or a host with no dot -> null
```

```text
returns an https address with a path as it is
returns the address of a site alone
puts https:// before an address with no scheme
returns null for each of: an empty text, white space inside, "...", "…", "›"
returns null for a scheme other than http and https
returns null for a host with no dot
```

## ScreenshotAnswer

### check

Test file: screenshot-answer.test.ts

```text
not five strings and a list of them, or an unknown kind -> unusable
nothing, or a pick with no name      -> nothing-found
a pick with no points, or a quote with no text -> unusable
else a pick or a quote, its address from WebAddress.findFull
```

```text
gives a pick holding the screenshot's ID, with white space trimmed and joined
leaves the source out of a pick, and gives null for an address that is not whole
gives a quote holding its words, its author and the screenshot's ID
gives a quote a null author when it has no name
gives nothing-found when the kind is nothing, and for a pick with no name
gives unusable
  when a field is missing
  when a field is not a string
  when the answer is null
  when the kind is another word
  when a pick or a quote has no text
```

## ScreenshotReader

### read

Test file: screenshot-reader.test.ts

```text
image = ImageReader.readImage(id, 'preview', isEdited, signal)
answer = askForJson(question with the image as a data URL)
ScreenshotAnswer.check(answer, id)
```

```text
reads the preview, edited when the photo is, and sends it as a data URL of its content type
returns what the answer amounts to, under the ID it was given
```
