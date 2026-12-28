---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Changing In Immich

All in the node environment.

## EditRepository

Test file: src/immich/assets/tests/edit-repository.test.ts (new)

### read and replace

```text
read: the action and parameters of each edit
replace: PUT the edits, or DELETE when there are none
400 with a reason: "Immich refused the crop: REASON". 403: the permission that is missing
```

```text
read
  returns the edits without their ids
  names asset.edit.get on a 403
replace
  puts the edits in the order given
  deletes them all for an empty list
  Immich refuses the crop
    throws with its reason, and keeps the status
  names asset.edit.create on a 403, and asset.edit.delete when deleting
  passes on a 500 as it is
```

## AssetUploader.upload

Test file: src/immich/assets/tests/asset-uploader.test.ts (new)

```text
send the form, then return its id unless the status is duplicate
```

```text
sends the file under its name as a JPEG, with both dates and the favourite, and returns its id
Immich calls it a duplicate
  throws, since the photo it names is another
names asset.upload on a 403
```

## ArchiveRepository

Test file: src/immich/tests/archive-repository.test.ts

### retire and reinstate

```text
one PATCH /api/assets each: archive and no favourite, or timeline and the favourite given
```

```text
retire
  archives the photo and takes its favourite off in one request
reinstate
  puts it back in the timeline with its favourite in one request
```

## AlbumReader.listAddableOf

Test file: src/immich/albums/tests/album-reader.test.ts

```text
GET /api/albums?assetId=ID, keeping those AlbumReader.mayAddTo passes for the user
```

```text
returns the user's own albums and those they may edit, and leaves out one they may only view
```
