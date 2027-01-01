---
created: 2027-01-02
updated: 2027-01-02
---

# Design Review

2027-01-02. The reviewer's verdict was not ready, with 10 findings and 2 more set aside for the user. Eleven are fixed, and one is rejected. The design is ready to build.

### Des-1: A new group has no name when the album could not be read again [fixed]

PostRepository.listPosts (Posting) leaves it out, so the view has no GroupView (Posting) to describe.

Fixed: useGrouping (Posting, new) uses the title that was sent, or else the slug, with a test for it.

### Des-2: The undo property breaks the lint rule on names [fixed]

ESLint wants the suffix Fn where the type can also be null.

Fixed: it is undoFn.

### Des-3: The commits left out places that build a changed class [fixed]

Commits 3, 5 and 6 did not name src/posting/wiring/post-services-factory.ts, or the tests that build AlbumGroups (Posting).

Fixed: each commit lists them, and GroupStores (Posting) is still exported from the index of groups.

### Des-4: The wiring test could not pass [fixed]

Without a Pixelfed account the view holds no group.

Fixed: the test reads changedIds and the database.

### Des-5: Two architecture pages had no replacement text [fixed]

Fixed: 5-tasks-and-docs.md has the line of 4-components.md, and the browser's storage in 3-containers.md.

### Des-6: Some changed code had no heading in the test plan [fixed]

Fixed: usePosts, GroupingNotice, App and LoosePhotoCell (Posting) have one.

### Des-7: Six line numbers were wrong [fixed]

Fixed: each was read again.

### Des-8: Five files had no table of contents, and one was too long [fixed]

Fixed.

### Des-9: A method was named without its class [fixed]

Fixed: it is AlbumImporter.importAfter (Posting, new).

### Des-10: Two choices were listed as assumptions [fixed]

Fixed: Z on a group's page, and the title of a tag used before, are in 4-pages.md.

### Des-11: The page differs from the agreed wireframe in two places [fixed]

"Refresh" is added, and the large photo covers the header.

Fixed: D13 states both. It is taken by default, and the user is told. Changing either later is small, so it does not block the build.

### Des-12: The user has not confirmed D12 [rejected]

It is taken by default, which the format of decisions allows where a wrong guess costs little. The user is told of it.
