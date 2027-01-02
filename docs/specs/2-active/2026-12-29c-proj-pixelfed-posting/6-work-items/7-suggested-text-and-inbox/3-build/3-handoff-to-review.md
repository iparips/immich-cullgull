---
created: 2027-01-02
updated: 2027-01-02
---

# Handoff to Review

Built 2 January 2027 from base commit 6510201. The gate `bun run build` passes: each of its steps ran from a script that overlaps the independent ones, with none left out.

Departures from the design, each now in its spec file unless marked otherwise:

- Suggestion.isNew and DraftPlan.isNew (Posting, new) exist, and SuggestionRepository.find (Posting, new) also gives a post that has only typed text. Else the first opening would write over a caption typed before it.
- SuggestionRepository.finish and SuggestionRepository.begin (Posting, new) keep the row of an untouched text that Mistral wrote once, so that "Suggest another" still knows what it said.
- usePublishing (Posting) keeps the group as it was when "Publish now" was pressed. The trial showed that a suggestion arriving under the open confirmation would have been sent unread.
- TypedTexts (Posting) holds one list, and lays it over through SavedTextWriter (Posting, new), so that saved and unsaved text follow the same rule.
- useGroupTexts, useSending, MistralLine and InboxRow (Posting, new) keep their callers within the size limits.
- "Undo suggestion" is hidden while Mistral writes, and the count is left out when no text is to go.
- useOpenedGroup (Posting, new) also tells the server when a group stops being locked while its page is open.
- StoresFactory (Posting, new) and sixth-migration.ts are split out for length.
- PostChecker.listSentPhotos (Posting) became generic in commit 3, and not 4, since the view needed it there. Not in a spec file.
- GroupingController (Posting) passes the changed photos on only when Immich refused none. Not in a spec file.

Verified, as the build prompt asked:

- The signatures in src/posting and migration 5 were as the design read them.
- No await stands between DraftPlan.isAwaiting and TextRepository.saveSuggested, nor between the confirmed texts' save and TextRepository.endReview.
- Unsaved text on the page and "Try again" hold together, but for the three gaps that 5-pages.md lists.

Checked in Chrome against a made-up Immich, Pixelfed and Mistral, outside the repo:

- The Inbox, Settings, and a group never asked, being written, to review, failed and without a key match the wireframes
- Killed while it wrote: the Inbox and the group said so, and Mistral got no request until asked
- A text typed just before "Try again" stayed, and only the caption was asked for
- "Publish now" while it wrote ended the run, and the text that was sent stayed
- A photo taken out while it wrote got no request
- With the tick off, a new group sent nothing, also once it was opened and the tick was back on
- Mistral was sent no file name, full tag, place or date. The end of the tag goes as the title when there is none

Left as it is:

- A group whose photos all left before anything was written counts as opened. Photos added later are written for only by the button.
- "Nothing needs you." can show for a moment before the account is read.

Findings cleared:

- max-lines-per-function, PostServicesFactory.build: split out its keepers, then StoresFactory
- max-depth, DraftRunner: waits with Promise.allSettled, then checks and saves in one step
- max-lines, posting-schema.ts: split out sixth-migration.ts
- complexity, SuggestionRow: split out SuggestionLine
- naming-convention, useOpenedGroup, useGroupTexts and useOpenGroup: take the object, and not its functions
- fallow dupes, a-publishing-side.ts and a-view-reader.ts: share buildViewStores
- fallow unused type exports, fake-mistral.ts: removed
- coverage gate, SuggestionRequestReader.read: a test of a body that is not JSON
