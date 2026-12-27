---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Reading And Merging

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
not four strings -> unusable
name empty       -> nothing-found
summary empty    -> unusable
else a pick, its address from WebAddress.findFull
```

```text
gives a pick holding the screenshot's ID, with white space trimmed and joined
gives null for an empty source, and for an address that is not whole
gives nothing-found when the name is empty
gives unusable
  when a field is missing
  when a field is not a string
  when the answer is null
  when there is a name and no summary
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

## MergeAnswer

### check

Test file: merge-answer.test.ts

```text
repeats is a list, each with a name and a summary
each has two or more whole numbers, from 1 to the count
no number twice
any of these fails -> null
```

```text
returns the repeats of a sound answer
returns an empty list when nothing repeats
returns null
  when repeats is not a list
  when a name or summary is empty
  when an item has one number
  when a number is not whole
  when a number is 0, or above the count
  when a number appears twice, in one item or in two
```

## PickMerger

### merge

Test file: pick-merger.test.ts

```text
fewer than two picks -> as they are, merged, nothing asked
repeats = MergeAnswer.check(askForJson(numbered picks))
null -> as they are, not merged
else each repeat replaces its first pick, and its other picks go
```

```text
one pick
  returns it as merged, and asks nothing
several picks
  asks with their numbers, names and summaries, and no photo ID or address
  puts a merged pick in the first one's place, with every screenshot
  takes the first address and the first source found among the merged
  keeps a pick that the answer leaves out
  returns them unchanged and unmerged when the answer breaks a rule
```
