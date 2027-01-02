---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review Notes

## Build Review

2027-01-02. Ready. Three findings: two fixed, one rejected. None is parked.

Which branches the tests reach is in [the coverage](5-review-test-coverage.md).

### Build-1: A post on another server could be taken for the lost one [fixed]

AttemptFinder.findByMedia (Posting, new) in src/posting/deliveries/attempt-finder.ts:6 compared media IDs over every attempt of a post. Each server numbers its own media. Say the first attempt failed on one server, and the next went to another and lost its answer. An older post there with an equal number would then count as the lost one. The group would be closed as published, when nothing was posted.

Fixed: only attempts on the last attempt's server count, with a test that fails without it. Step 2 of [Looking For A Lost Post](../2-design/02-double-posts.md#looking-for-a-lost-post) still says "any attempt", since this review may not change the design.

### Build-2: No test held the day's allowance for clocks that differ [fixed]

LostPostFinder.isTooOld (Posting, new) in src/posting/publishing/looking/lost-post-finder.ts:74 reads on until a post is a day older than the first attempt. Without that day, a server whose clock is an hour behind could hide the lost post on the second page. The post would be called absent, and could be made twice. CLOCK_MARGIN_MS could be taken out with every test passing.

Fixed: a test puts the lost post on the second page of such a server, and fails without the day.

### Build-3: Two folders hold more than ten files [rejected]

The code-generation skill allows a package ten files. src/posting/testUtils went from 9 to 15, and src/posting/page/views/group-pages from 12 to 13.

Rejected: testUtils holds fakes and builders that tests import one by one, by path, and AGENTS.md exempts it from the rule on a package's index. A split would only change those paths. The other folder was over before this build, and GroupHeading (Posting, new) belongs with the rest of a group's page.

### Checks

| Check             | Result                                                                                                                     |
|-------------------|----------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1, a gap in the design too. The rest matches it, or a departure the handoff gives a sound reason for                 |
| Unrequested edits | Pass: none found in the diff from 39df4ab                                                                                  |
| New branch tests  | Build-2. See [the coverage](5-review-test-coverage.md)                                                                     |
| Comments          | Pass: comments, externals headers and package diagrams match the code                                                      |
| Leftovers         | Pass: no TODOs, debug logging or local paths                                                                               |
| Rules             | Build-3. Otherwise a pass, read against the code-generation and code-unit-tests skills                                     |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                        |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores               |
| Line moves        | Pass: each split the handoff lists names a job of its own, such as PhotoSender for all that comes before the final request |
| Gate              | Pass: bun run build before the fixes. After them, each of its steps, the independent ones side by side. It has 2,864 tests |

26 single changes were made to the code, one at a time, to see which the tests notice. Three went unnoticed. Build-2 is one, and the other two are gaps in the coverage.

This review opened no browser, and called no real Immich or Pixelfed. The fixes are covered by tests alone.

### Open Questions

None.

### Pre-existing

- The diagram in src/posting/posts-view/index.ts gives AccountRepository (Posting) the key file. PostsViewReader (Posting) only calls its find method, which does not read that file.
- src/posting/page/hooks holds 12 files and src/posting/server/routes 11, as before this build.
