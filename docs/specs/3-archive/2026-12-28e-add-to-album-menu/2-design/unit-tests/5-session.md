---
created: 2026-12-28
updated: 2026-12-28
---

# Session Tests

## AlbumAddReport

### describe

In a new file, src/page/session/tests/album-add-report.test.ts.

```text
join the sentences of 3-adding-photos.md, leaving out counts of zero
```

```text
one photo added
  says "1 photo added to "Beach"."
some added and some already in it
  says both counts
none added
  says that nothing was added, and how many were in it already
refused with no_permission
  says that they are gone or not the user's to share
refused without a reason
  says that Immich did not say why
refused with another reason
  gives Immich's own word
the album was not remembered
  says so last
```

## SessionAlbumAdder

In a new file, src/page/session/tests/session-album-adder.test.ts, through CullSessionFactory.open with aPageApi.

### addToAlbum

```text
clear the message
outcome = PageApi.addToAlbum
CullSessionRepository.addAlbumName for the photos in the album
CullSessionRepository.addToMessage with the report
on an error: CullSessionRepository.addToMessage "The photos were not added to "{name}". {message}"
```

```text
names already read
  shows the album's name under each photo in it, and under no other
  reports the counts, in place of an older message
  leaves the photos, marks and groups as they were
names still being read
  keeps them null after the add
  shows the album's name with the others once they arrive
names that could not be read
  stay null after the add
the server refuses
  gives the reason, and changes no name
photos being moved
  adds all the same, and keeps the move's message
```

### addToNewAlbum

```text
as SessionAlbumAdder.addToAlbum, with PageApi.addToNewAlbum
on an error: "The album "{name}" was not made. {message}"
```

```text
the album is made
  shows its name under the photos, and reports the count
the server refuses
  gives the reason, and changes no name
```

## What The Same Cases Cover

AddedAlbums.mergeInto's own cases cover names that arrive with the album among them.

These have no cases of their own. The outlines above reach each branch.

### CullSessionFactory.buildChanges

```text
pass SessionAlbumAdder's two methods on
```

### CullSessionRepository.addAlbumName

```text
keep the add in AddedAlbums
if the names are read: change them to AddedAlbums.mergeInto(names)
```

### CullSessionRepository.setOtherAlbumNames

```text
change the names to AddedAlbums.mergeInto(names read)
```

### SessionOpener.readOtherAlbumNames

```text
CullSessionRepository.setOtherAlbumNames, where it changed the names itself
```

### countPhotos

Now exported. move-report.test.ts covers it as before.
