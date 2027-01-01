---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Shared, and Rules

## Table of Contents

1. [PhotoTagger](#phototagger)
2. [TagChange.merge](#tagchangemerge)
3. [TagRepository.tag and untag](#tagrepositorytag-and-untag)
4. [PhotoMenuTarget.build](#photomenutargetbuild)
5. [TitleSlug.build](#titleslugbuild)
6. [TagPattern](#tagpattern)

## PhotoTagger

Test file: src/shared/immich/tests/photo-tagger.test.ts

### createTag

```text
sends the full name to PUT /api/tags, and returns the ID
```

### tagPhotos and untagPhotos

```pseudocode
answers = PUT or DELETE /api/tags/{id}/assets with the IDs
changed = answers with success
refusals = the others, but for duplicate when tagging and not_found when untagging
```

```text
tagPhotos
  some succeed, one is a duplicate, one is refused
    returns the first as changed, the last with its reason, and the duplicate in neither
untagPhotos
  one succeeds, one is not found
    sends DELETE, and returns the first alone
```

## TagChange.merge

Test file: src/shared/immich/models/tests/tag-change.test.ts

```text
a photo changed by two changes: is listed once
a photo refused by two changes: is listed once, with the first reason
no change: is empty
```

## TagRepository.tag and untag

Test file: src/shared/immich/tests/tag-repository.test.ts. Every existing case stays as it is, and is the proof that culling is unchanged.

## PhotoMenuTarget.build

Test file: src/shared/photo-grid/menu/tests/photo-menu-target.test.ts. Both cases gain clickedId: the photo clicked, whether or not it is selected.

## TitleSlug.build

Test file: src/posting/rules/tests/title-slug.test.ts

```text
Night market            night-market
Café  del/Mar!          cafe-del-mar
हिन्दी गली                हिन्दी-गली, vowel signs included
Øresund                 øresund
!!!                     empty
```

One test, with a row for each step of TitleSlug.build (Posting, new).

## TagPattern

Test file: src/posting/rules/tests/tag-pattern.test.ts

### buildSlug

```text
title with letters: puts the year and the month, in two digits, before its slug
title with none: returns an empty text
```

The date is made with new Date(2026, 2, 31), which is March in whatever zone the test runs.

### buildTagName, fits and exampleSlug

```text
buildTagName puts cullgull/ before the slug
fits is true for the tag of a group
fits is false for a tag below one, a month of 13, a missing title, and an empty slug
exampleSlug is the example without cullgull/, and fits
```
