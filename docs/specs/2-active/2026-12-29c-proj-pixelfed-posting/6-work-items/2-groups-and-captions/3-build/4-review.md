---
created: 2027-01-01
updated: 2027-01-01
---

# Build Review Notes

## Build Review

2027-01-01. Not ready as built. Six findings, all fixed, so the build is now ready.

### Build-1: The end of a lens name in brackets was lost [fixed]

CameraExif.build (Posting, new) in src/posting/photos/camera-exif.ts:11 gave sharp the names as Immich has them. libvips, under sharp, drops a last part in brackets from any EXIF text. A trial with the lens "35mm F1.4 DG | A (012)" wrote "35mm F1.4 DG | A" into the file. Make and model lose theirs too.

Fixed: CameraExif.writeText (Posting, new) adds an empty pair of brackets after such a name, for libvips to drop instead. A test for each of the three fails without it.

### Build-2: A failed save was not tried again on leaving the box [fixed]

TextSaver.flush (Posting, new) in src/posting/page/hooks/text-saver.ts:26 forgot the text before the server had answered. Say a save failed half a second after the last key, and the user then left the box. Nothing was sent, though [2-photos-and-text.md](../2-design/2-photos-and-text.md#captions-and-alt-text) says that leaving saves at once. Only another key saved it.

Fixed: a text that failed counts as unsent again, unless a newer one was typed. Two tests cover it. What remains is under Open Questions.

### Build-3: A refresh could give one account the limits of another [fixed]

LimitsRefresher.refresh (Posting, new) in src/posting/accounts/limits-refresher.ts:11 waits for the server, up to 30 seconds, then saves the limits to whichever account there is. If the user connected an account on another server meanwhile, it got the first server's limits until the next "Refresh".

Fixed: the limits are saved only while the account is still on the server they came from, with a test.

### Build-4: Nothing tested that text goes to the group on screen [fixed]

useSavedText (Posting, new) keeps the first save function it is given, so GroupPage (Posting, new) depends on its key in src/posting/page/views/app.tsx. With the key taken out, every test still passed, and a caption typed in the second group was saved to the first.

Fixed: a test in group-page.test.tsx goes from one group to another and types. It fails without the key.

### Build-5: Four promised behaviours had no test [fixed]

Each could be taken out of the code with every test still passing:

- The page saying why a refresh or a choice of album failed, in app.tsx
- The album box going back to the album before, when the one picked cannot be read, in album-bar.tsx
- The album box and "Refresh" being off while Immich is read
- Four searches at a time in GroupReader, and two pictures at a time in PreparedPhotoReader (Posting, new)

Fixed: tests in groups-page, group-page, group-reader and prepared-photo-reader cover them.

### Build-6: Ordering photos changed the list it was given [fixed]

AlbumSorter.orderByTimeTaken (Posting, new) in src/posting/immich/album-sorter.ts:86 sorted its parameter in place. The code-generation skill says no method changes a parameter. Its one caller passed a fresh list, so nothing went wrong.

Fixed: it returns a sorted copy.

### Checks

| Check             | Result                                                                                                                                             |
|-------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1, Build-2 and Build-3. The rest matches the design, or a departure the handoff gives a sound reason for                                     |
| Unrequested edits | Pass: none found in the diff from 9933f42                                                                                                          |
| New branch tests  | Build-4 and Build-5. See [the coverage](5-review-test-coverage.md)                                                                                 |
| Leftovers         | Pass: no TODOs, debug logging, local paths or private details                                                                                      |
| Rules             | Build-6. Otherwise a pass, read against the code-generation and code-unit-tests skills                                                             |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                                                |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores                                       |
| Line moves        | Pass: each split the handoff lists names a job of its own. usePostsView reads, useTypedTexts holds what was typed, and TextSaver times the saving |
| Gate              | Pass: bun run build, before the fixes and after them                                                                                               |

### Tried Outside The Tests

- sharp on a colour picture, a grey one and a lens name with accents. A grey preview comes out as sRGB. EXIF text is plain ASCII, so ü becomes u, and a Japanese letter becomes a question mark.
- The SQL of PostRepository (Posting, new) under bun:sqlite, since the tests run it in Node.

This review opened no browser, started no container, and called no real Immich or Pixelfed. It did not repeat the builder's comparison with the wireframes.

### Open Questions

- Should the page say so when a save fails after the user has left the group's page? The box that would say it is gone. Coming back shows the typed text with no warning, and a reload then loses it. The design names no place for such a message.

### Pre-existing

None found.
