---
created: 2027-01-02
updated: 2027-01-02
---

# Build Review Notes

## Build Review

2027-01-02. Ready. Seven findings: five fixed, two rejected. None is parked, and none breaks the rule of one group for each posting time.

Which branches the tests reach is in [the coverage](5-review-test-coverage.md).

### Build-1: The Inbox lists a queued group that needs nobody [fixed]

GroupReasonFinder.find (Posting) in src/posting/page/inbox/group-reason-finder.ts hid a failure only when it was the server's fault. A group that failed by its own fault, or for lack of access, and was then approved again went on saying "Not published." until it went out. [The design](../2-design/09-joining.md) gives a queued group a line only for a problem that would stop it.

Fixed: no failure of a queued group gives a line. Two cases more in its test.

### Build-2: The browser's own zone can drop out of the list [fixed]

PostingTimesForm (Posting, new) in src/posting/page/views/settings-pages/posting-times-form.tsx added the saved zone twice, and never the browser's, once one was saved. A browser whose list leaves out its own zone then no longer offered it.

Fixed: the list always holds the browser's zone and the saved one. A test covers it.

### Build-3: The log does not say how late a posting time opened [fixed]

ScheduleLogger.logOpened (Posting, new) in src/posting/schedule/schedule-logger.ts wrote "begun". [The design](../2-design/02-design.md#logging) asks for the seconds, which tell a sleeping computer from a fault.

Fixed: it writes "opened 15 s later", and the test holds it. Three other messages are worded apart from the design and hold the same facts, so they stay.

### Build-4: Four behaviours had no test [fixed]

- QueueSwitch.pauseForOtherAccount (Posting, new) also compares the server. Without that, groups approved for one server could go to another where the account has the same ID
- TurnRunner.run (Posting, new) takes out a group that the look found published
- useQueue (Posting, new) scrolls to the top when it opens the next group
- Two groups that failed at one posting time, the second by its own fault, as the test plan asks

Fixed: each has a test. The first three were each seen to fail without the behaviour.

### Build-5: Three package diagrams leave out externals, and one header opens twice [fixed]

- src/posting/schedule/index.ts and src/posting/wiring/index.ts left out the key file and the prepared pictures folder, which the headers of the classes name
- src/posting/groups/index.ts left out that AlbumImporter (Posting) tells an ImportListener (Posting, new)
- src/posting/settings/index.ts opened its comment twice

Fixed: all four.

### Build-6: Four folders hold more than ten files [rejected]

The code-generation skill allows ten.

| Folder in src/posting | Files before | Files now |
|-----------------------|--------------|-----------|
| testUtils             | 19           | 22        |
| wire/models           | 13           | 14        |
| publishing/models     | 10           | 12        |
| wiring                | 8            | 11        |

Rejected: the files have one job each, and two of the folders were over before. A split moves files that other work items import, so it belongs in a change of its own.

### Build-7: A refused "Suggest another" still takes the group out of the Queue [rejected]

SuggestionController.suggest (Posting) removes the group before GroupDrafter.draftAnother (Posting) can refuse, say without a Mistral key.

Rejected: the design asks for that order, and the page turns the button off without a key. The group goes back to Groups, so nothing is sent unasked.

### Checks

| Check             | Result                                                                                                                      |
|-------------------|-----------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1, Build-2 and Build-3. The rest matches the design, or a departure the handoff gives a sound reason for              |
| Unrequested edits | Pass: none found in the diff from 6bd7ea9                                                                                   |
| New branch tests  | Build-4. See [the coverage](5-review-test-coverage.md)                                                                      |
| Comments          | Build-5. Otherwise a pass for code. One legend in the project's docs is under Open Questions                                |
| Leftovers         | Pass: no TODOs, debug logging or local paths                                                                                |
| Rules             | Build-6. Otherwise a pass, read against the code-generation and code-unit-tests skills                                      |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                                         |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores                |
| Line moves        | Pass: each split the handoff lists names a job of its own, such as TurnRecorder for what a turn came to                     |
| Gate              | Pass: bun run build, before the fixes and after the last one. It has 3,580 tests                                            |

42 single changes were made to a copy of the code, one at a time, to see which the tests notice. Five went unnoticed. Three are in Build-4 and are noticed now. The other two are under [what is left open](5-review-test-coverage.md#what-is-left-open).

This review opened no browser, and called no real Immich, Mistral or Pixelfed.

### Open Questions

- The legend of the diagram in [4-components.md](../../../4-architecture/4-components.md) still names orange, which no box has now. It was outside what this review may write.
- The [project's index](../../../index.md) still says that this review is owed, for the same reason.

### Pre-existing

- src/posting/testUtils and src/posting/wire/models were over ten files before this build.
