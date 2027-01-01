---
created: 2027-01-02
updated: 2027-01-02
---

# Requirements Review Notes

## Requirements Review

2027-01-02. Verdict: not ready, with 12 findings. All are fixed, so the stage is ready.

### Req-1: Photos over the server's limit had no stated fate [fixed]

PostChecker.listSentPhotos (Posting) takes the first ones only, so a group too large can go. Its tag then makes no second post.

Fixed: those left behind count as photos given the tag later. The confirmation says how many there are.

### Req-2: What turns "Publish now" off did not match the code [fixed]

PostChecker.findProblems (Posting) also stops a group with no photo, and one with a tag below its title. It counts a published group's tag too.

Fixed: the button follows that list. A published group's tag no longer counts, and access that has expired stops the group as well.

### Req-3: Only two kinds of failure were covered [fixed]

Nothing was said of an upload that times out, or a photo Immich cannot supply.

Fixed: whatever goes wrong before the final request is failed.

### Req-4: An absent post could be sent again at once [fixed]

The acceptance criteria and the design wait ten minutes, and the requirements did not.

Fixed: the wait, the account that is looked in, and when Cullgull looks by itself are all stated.

### Req-5: A failed post could be approved, with a button of another feature [fixed]

"Approve for publication" comes with Queue and schedule.

Fixed: only "Publish now" is named.

### Req-6: Motivation and References were missing, and an assumption was in the wrong file [fixed]

Fixed: both sections are there, and 3-decisions.md holds the assumptions. That every post is public is now in scope.

### Req-7: Nothing said what can be changed while a post is publishing or unknown [fixed]

PostRepository.saveCaption, saveAltText and saveOrder (Posting) always work today. A group with no photo left in the album leaves Groups.

Fixed: a section of its own says what is refused, and that such a group stays listed. "Refresh" is off on its page, as the project's wireframes show.

### Req-8: Failed and unknown posts were described under the History [fixed]

Fixed: they moved to Failures. The History lists what the project's wireframes show, the pictures included.

### Req-9: The check of a lost answer did not say when to restart [fixed]

Fixed: it restarts at "Making the post", and asserts one copy. An answer lost on purpose is tried against a made-up Pixelfed during the build.

### Req-10: The rules that join it to Ungrouped had to be searched for [fixed]

Fixed: it links the delivery plan's list.

### Req-11: Some bullets held several points [fixed]

Fixed: they are split.

### Req-12: Two headings named topics, and the setup asked for unused photos [fixed]

Fixed: each heading names the behaviour, and the setup holds only what the checks use.

### Found while settling these

The account can be replaced in another tab between the page's loading and the confirmation. Confirming now sends only to the account that was named.
