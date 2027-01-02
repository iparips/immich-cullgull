---
created: 2027-01-02
updated: 2027-01-02
---

# Handoff to Review

Built 2 January 2027 from base commit 39df4ab. The gate `bun run build` passes: each of its steps ran from a script that overlaps the independent ones, with none left out. It has 2862 tests.

Departures from the design, each now in its spec file:

- UploadChecker.isUnused (Posting, new) throws on a 2xx that holds no ID, since Pixelfed answers an empty list when it does not know the account.
- UnknownPostChecker, LostPostFinder and LookDoubts (Posting, new) sit in publishing/looking, or publishing would pass ten files.
- PhotoSender and AttemptFailure (Posting, new) are split from AttemptRunner (Posting, new), so that only an error before the final request gives failed.
- PublishPlan (Posting, new) holds the session, and PublishGuard.check (Posting, new) refuses one of another server.
- LostPostFinder.find (Posting, new) counts its waits to the start of the look, since a post could still appear while it reads.
- usePublishing (Posting, new) takes no account, and Publishing.confirm does. The account may not be read yet when a group's page opens.
- CurrentPage, GroupHeading, ConfirmationLines and GroupDeliveries (Posting, new) are not in the design. They keep App, GroupEditor, PublishDialog and the poll within the size limits.
- usePublishingPoll (Posting, new) drops an answer that the view changed under.
- useMoveToHistory (Posting, new) uses history.replaceState and dispatches a hashchange, since fallow's security check refuses window.location.replace with an address made at run time.
- An address that is not in the History puts "Other posts" over the rows. The design did not say.
- PublishedUploads.buildLastTimes (Posting, new) gives every time at once, in place of a search for each photo.
- GroupRegrouper.regroup (Posting, new) also returns what Immich refused when the old tag came off.
- "Published {day}" has room for two lines, since the smallest picture cut off the time zone.

Checked in Chrome against a made-up Immich and a made-up Pixelfed, outside the repo:

- Four groups were published, and the made-up Pixelfed held four posts, one for each
- Killed after the post was made, before its answer: the next start found the post, and made no second
- Killed before the post was made: it stayed unknown, "Check again" after ten minutes gave failed, and publishing again made one post
- A second publish during each of these got 409
- A refusal by Pixelfed showed as failed, with what it said, on the group's page and in Groups
- Cancel has the focus in the confirmation, Escape closes it, and Back from the History leads to Groups
- A published photo grouped with a loose one kept both tags, showed its earlier post, and left the History as it was
- No prepared file was left once every group was published

Left as it is: the notice with "Undo" stays after its group is published. The server refuses it then, as the design says.

Findings cleared:

- max-lines-per-function, delivery-repository-begin.test.ts, history-builder.test.ts, post-sorter.test.ts, publish-dialog.test.tsx and history-page.test.tsx (src/posting): split the tests, or extracted helpers
- max-depth, lost-post-finder.ts and unknown-post-checker.ts (src/posting/publishing/looking): extracted methods
- no-restricted-imports and max-lines-per-function, a-publishing-side.ts (src/posting/testUtils): imports the package's index, and is split
- max-lines-per-function, PostServicesFactory.build (src/posting/wiring/post-services-factory.ts): extracted methods
- max-lines-per-function and naming-convention, usePublishingPoll (src/posting/page/hooks/sending/use-publishing-poll.ts): moved the comparing to GroupDeliveries
- max-lines-per-function, usePublishing (src/posting/page/hooks/sending/use-publishing.ts): extracted useSending
- complexity, App (src/posting/page/views/app.tsx): extracted CurrentPage
- complexity, PublishRow (src/posting/page/views/sending/publish-row.tsx): split the component
- fallow security, open redirect, useMoveToHistory (src/posting/page/hooks/sending/use-move-to-history.ts): replaceState in place of location.replace
