---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Pages of Groups

Each is tested through App (Posting), in src/posting/page/views/group-pages/tests.

## GroupPage, GroupEditor, GroupPhotos, PhotoCard and useGroupPhotos

Test files: group-page.test.tsx and group-photos.test.tsx in src/posting/page/views/group-pages/tests

```text
photo clicked, then U: takes it out
Shift and a click: selects the range
U while typing a caption: types it
reordering: no photo can be selected, and the selection is gone
last photo taken out: says its text is kept
group with a title: is headed by it, with the tag below
```

## GroupList and GroupsPage

Test file: groups-page.test.tsx in the same folder

```text
group with a title: the row shows it, then the tag
no group: the text leads to Ungrouped
```
