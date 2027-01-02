---
created: 2027-01-02
updated: 2027-01-02
---

# Design Review Notes

## Design Review

2027-01-02. Verdict: not ready, with 14 findings. All are fixed, so the stage is ready. The fixes were not reviewed again.

### Des-1: A tab showing old text could overwrite newer text [fixed]

"Suggest" sent every text on the screen, and the server took each difference for the user's typing.

Fixed: it sends only what that tab typed and has not saved.

### Des-2: "Try again" could replace a caption the user had just typed [fixed]

The page kept showing a failure the server had already cleared, and the server then took the click for "Suggest another".

Fixed: SavedTextWriter.write (Posting, new) clears the failure on the page, and the request says which button was pressed.

### Des-3: "Suggest another" could repeat a text that was undone [fixed]

Only the text now in the box was sent as the one to avoid.

Fixed: the column last_suggestion keeps what Mistral wrote last.

### Des-4: An error on a text nobody waits for failed the group [fixed]

Fixed: DraftRunner (Posting, new) drops such an error as it drops such an answer. A failed group with no sent text awaited shows as idle.

### Des-5: A character typed and deleted hid the suggestion [fixed]

TypedTexts (Posting) kept the empty text for as long as the page was open.

Fixed: it forgets a text once it is saved. What is left of the gap is in [5-pages.md](5-pages.md#typed-text-and-new-suggestions).

### Des-6: A photo taken out and added back got no alt text [fixed]

Fixed: SuggestionRepository.finish (Posting, new) deletes the row of a text never written, and GroupDrafter.draftAdded (Posting, new) gets the IDs of the added photos.

### Des-7: The page and the poll counted the texts to go differently [fixed]

Fixed: both compare awaitedCount, and the page shows the number of awaitedKeys.

### Des-8: The folder controllers/suggestions broke the lint rule on imports [fixed]

Fixed: it is named suggesting.

### Des-9: A test that builds GroupViewBuilder was not listed [fixed]

Fixed: group-view-builder.test.ts:21 is in the interfaces and the tasks.

### Des-10: Two commits held code only tests used [fixed]

Fixed: drafting and its wiring are one commit, and SuggestionRepository (Posting, new) moved to the commit that reads it.

### Des-11: A line reference was wrong [fixed]

Fixed: PostChecker.listSentPhotos (Posting) is at post-checker.ts:25-27.

### Des-12: Two docs would have gone stale [fixed]

Fixed: the user guide keeps its sentence on "Review groups", and the components diagram gains the arrow from Routes to Drafting.

### Des-13: Publishing could mark an alt text the user never saw as emptied by them [fixed]

Fixed: TextRepository.saveConfirmed (Posting, new) counts a blank text over a suggestion as untouched.

### Des-14: Two wireframes disagreed on the number of groups to review [fixed]

Fixed: both show two. The reviewer could not render them, and the author did.
