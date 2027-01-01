---
created: 2027-01-02
updated: 2027-01-02
---

# Requirements Review

2027-01-02. The reviewer's verdict was not ready, with 9 findings. All are fixed, so the requirements are ready for the design.

### Req-1: A photo taken out does not always come back under Ungrouped [fixed]

One in two groups is still in the other. One tagged only below the title, as cullgull/2026-12/lisbon-trams/night, would stay in the group without an error, since TagRepository.untag (Shared) takes a tag that is not there as success.

Fixed: taking a photo out takes off the tags below too, and the requirements name the exception.

### Req-2: What later features build is not told apart [fixed]

"Show published" and three more rules on published groups sat under In Scope, and the Queue's rule had no owner named.

Fixed: an Out of Scope section hands each to Publishing, or to Queue and schedule.

### Req-3: "In use" leaves three cases open [fixed]

An empty tag, a tag used only outside the album, and a tag whose group left the album. Immich v4.0.1 deletes an empty tag only when its Tag Cleanup job is run, which is not among its nightly ones.

Fixed: only a group in the album counts. D12 says an old tag brings its text back, taken by default.

### Req-4: Undo is one sentence, and a failure half-way is missing [fixed]

Nothing said what "Undo" covers, how long it stays, or what the user sees when Immich refuses a photo or stops answering.

Fixed: two sections, Undo and When Immich Fails.

### Req-5: Nothing says where the title shows [fixed]

Only the requirements of Settings did, and Settings is built last.

Fixed: a section, Where the Title Shows, with the same rule.

### Req-6: Motivation and References are missing [fixed]

Fixed: both are there.

### Req-7: The acceptance criteria are thin [fixed]

One of three waited for Publishing, two had a compound Then, and neither "Undo" nor a missing permission had a check.

Fixed: five checks. The one on published photos is now with Publishing.

### Req-8: The menu and Enter differ from the wireframe [fixed]

The wireframe has "Look closer" in the menu, and shows one photo large. When culling, Enter opens every selected photo.

Fixed: the menu has "Look closer", and Enter opens the photo with the focus alone.

### Req-9: Text about the past [fixed]

The requirements and the index spoke of Shared grid and Groups and captions as still to be built. The design prompt has a paragraph of 115 words.

Fixed: both are reworded. The prompt is spent, and stays as it was run.
