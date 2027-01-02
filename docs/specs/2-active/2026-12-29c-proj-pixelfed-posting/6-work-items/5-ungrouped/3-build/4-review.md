---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review Notes

## Build Review

2027-01-02. Not ready as built. Six findings, all fixed, so the build is now ready.

### Build-1: An emoji in a title left an unseen character in the tag [fixed]

TitleSlug.build (Posting, new) in src/posting/rules/title-slug.ts kept every Unicode mark. An emoji such as ❤️ is a symbol and then an invisible mark. So "Night market ❤️" gave a tag ending in a hyphen and a character nobody can see. "❤️" alone gave a slug that looks empty, yet was accepted. The requirements say that symbols become one hyphen, with none at the ends.

Fixed: the marks that only make an emoji are dropped. Two rows in title-slug.test.ts fail without it.

### Build-2: A refusal was lost when the dialog had been closed [fixed]

GroupDialog (Posting, new) in src/posting/page/views/ungrouped-pages/group-dialog.tsx can be closed while it says "Grouping". When the server then refused, or could not be reached, the message went to the closed dialog. The user saw nothing, and would think the photos were grouped.

Fixed: the message then shows in the notice at the foot of the window, with a test.

### Build-3: Each picture the browser gave up on was logged as an unexpected error [fixed]

AlbumPhotoRoutes (Posting, new) stops asking Immich when the browser no longer waits, as on a fast scroll. PostingServer.handle (Posting) in src/posting/server/posting-server.ts took that for a fault, and logged "Unexpected error" for each picture. PageServer (Culling) has a case for it, which was not carried over.

Fixed: PostingServer answers 499 and logs nothing, as PageServer does, with a test.

### Build-4: The large view could open by itself [fixed]

useLargePhoto (Posting, new) in src/posting/page/hooks/ungrouped/use-large-photo.ts stayed open when the grid ran out of photos. Say the user adds the last loose photo to a group, and presses Enter before the answer comes. The view goes with the photo, and "Undo" later opened it again.

Fixed: it closes when no photo is left, with a test.

### Build-5: An emptied slug was blamed on the title [fixed]

GroupNameHint.describe (Posting, new) in src/posting/page/hooks/grouping/group-name-hint.ts looked only at whether the slug was blank. With the title "Boats" and the slug emptied by the user, it said "this title has no letter or number".

Fixed: it then gives the example of a slug, with a test. A title such as "!!!" still asks for a slug.

### Build-6: Promised behaviours had no test [fixed]

The plan's grouping-notice.test.tsx was never written, and the handoff does not say so. Each of these could also be taken out of the code with every test passing:

- The month coming from the newest photo selected, and "Tags it" for one photo
- "Group" and "Take out of the group" being off during a refresh, and "Refresh" on a group's page during a change
- A change waiting for an import under way
- The action named in the log
- The large view showing the next photo after one that did not load

Fixed: the file is there, and tests cover each. Another covers photos being selected again after "Undo", per [D14](../2-design/6-decisions.md). What remains is in [the coverage](5-review-test-coverage.md).

### Checks

| Check             | Result                                                                                                                                     |
|-------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1, Build-2, Build-4 and Build-5. The rest matches the design, or a departure the handoff gives a sound reason for                    |
| Unrequested edits | Pass: none found in the diff from 8e2d126                                                                                                  |
| New branch tests  | Build-6. See [the coverage](5-review-test-coverage.md)                                                                                     |
| Leftovers         | Pass: no TODOs, debug logging, local paths or private details                                                                              |
| Rules             | Pass, read against the code-generation and code-unit-tests skills                                                                          |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                                        |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores                               |
| Line moves        | Pass: each split the handoff lists names a job of its own. LatestChange says what the notice reports, and useWaiting whether a change runs |
| Gate              | Pass: bun run build before the fixes. After them, each of its steps, run side by side                                                      |

31 single changes were made to the code, one at a time in a copy, to see which the tests notice. This review opened no browser, and called no real Immich or Pixelfed. The fixes are covered by tests alone.

### Open Questions

- Should "Undo" stay after Immich fails to undo? As designed, the notice then gives the failure, and "Undo" goes. The photos can still be taken out on the group's page.

### Pre-existing

None found.
