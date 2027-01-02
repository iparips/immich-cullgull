---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review Notes

## Build Review

2027-01-02. Ready. Six findings: three fixed, three rejected. None is parked, and none loses or sends text by mistake.

Which branches the tests reach is in [the coverage](5-review-test-coverage.md).

### Build-1: Eight behaviours could be taken out with every test passing [fixed]

- useOpenedGroup (Posting, new) tells the server when a group stops being locked. The handoff names it, and no test held it
- GroupDrafter.draftAdded (Posting, new) writes for the added photos alone, also when the other texts are empty
- AltTextWriter.write and CaptionWriter.write (Posting, new) give Mistral two minutes. Without that, a lost answer leaves a group writing until the next start
- SuggestionRow (Posting, new) shows a line as a warning only after a failure
- CaptionBox (Posting) drops "Not reviewed yet" once the text is reviewed
- InboxRow (Posting, new) shows a group's first photo, and its reason as a warning

Fixed: each has a test, and each test fails without the behaviour.

### Build-2: A comment says that a group keeps only typed text [fixed]

The header of PostRepository (Posting) in src/posting/groups/post-repository.ts:35 said "with the text typed for it". Mistral's text is kept there too.

Fixed: it says "with its text".

### Build-3: Two tests build what they expect with a builder [fixed]

The code-unit-tests skill forbids it. In saved-text-writer.test.ts, a default of aSuggestionView could hide a field that SavedTextWriter.write (Posting, new) changed by mistake.

Fixed: both start from the view that went in, and name each field that changes.

### Build-4: Alt text of a photo that left keeps an old group from being new [rejected]

MARK_ALT_TEXTS_TYPED in src/posting/store/sixth-migration.ts:25 also counts photos no longer in the group. Such a group shows no text, and still gets none when it is opened. [The requirements](../1-requirements/1-requirements.md) promise text to a group with no caption and no alt text.

Rejected: the text is still stored, and comes back with the photo. The design gives this SQL word for word, and "Suggest with Mistral" writes for the group.

### Build-5: "Undo suggestion" shows when only a photo that left can go back [rejected]

SuggestionViewBuilder.build (Posting, new) in src/posting/posts-view/suggestion-view-builder.ts:20 looks at every text, so the button can change nothing in sight.

Rejected: no text on the page is lost. The button can also end a review that only that photo's text began, which otherwise lasts until the group is published.

### Build-6: Six folders hold more than ten files [rejected]

The code-generation skill allows ten.

| Folder in src/posting    | Files before | Files now |
|--------------------------|--------------|-----------|
| testUtils                | 15           | 19        |
| page/hooks               | 12           | 14        |
| wire/models              | 9            | 13        |
| server/controllers       | 11           | 12        |
| server/controllers/tests | 10           | 12        |
| drafting/tests           | 0            | 11        |

Rejected: the design places these files, and wire/models only declares types. Four of the six were at ten or over before. A split moves files that other work items import, so it belongs in a change of its own.

### Checks

| Check             | Result                                                                                                       |
|-------------------|--------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-4. The rest matches the design, or a departure the handoff gives a sound reason for                    |
| Unrequested edits | Pass: none found in the diff from 6510201                                                                    |
| New branch tests  | Build-1. See [the coverage](5-review-test-coverage.md)                                                       |
| Comments          | Build-2. Otherwise a pass: comments, externals headers and package diagrams match the code                   |
| Leftovers         | Pass: no TODOs, debug logging or local paths                                                                 |
| Rules             | Build-3 and Build-6. Otherwise a pass, read against the code-generation and code-unit-tests skills           |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                          |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores |
| Line moves        | Pass: each split the handoff lists names a job of its own, such as StoresFactory for what keeps the groups   |
| Gate              | Pass: bun run build, before the fixes and after the last one. It has 3,146 tests                             |

26 single changes were made to the code, one at a time, to see which the tests notice. Eight went unnoticed. They are Build-1, and all are noticed now.

This review opened no browser, and called no real Immich, Mistral or Pixelfed.

### Open Questions

None.

### Pre-existing

- src/posting/page/views/group-pages holds 13 files, src/posting/publishing/tests 11 and src/posting/groups/tests 11, as before this build.
