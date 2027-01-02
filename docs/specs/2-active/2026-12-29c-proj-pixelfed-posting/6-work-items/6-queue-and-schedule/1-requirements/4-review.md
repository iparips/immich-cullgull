---
created: 2027-01-02
updated: 2027-01-02
---

# Requirements Review Notes

## Requirements Review

2027-01-02. Verdict: not ready, with 14 findings. All are fixed, so the stage is ready.

### Req-1: Several failures fit no rule [fixed]

Immich can reject its key, either server can answer with an error of its own, and a photo can fail to be prepared. None was covered.

Fixed: by the reasoning of D16, a fault of a server is tried again, and a fault of the group sends it back. An Immich that rejects the key counts as a server's fault.

### Req-2: A queued group can be unknown or publishing [fixed]

The rules let its text be changed, while GroupContents.isLocked (Posting) locks both states today. Two other files said that such a group stays in Groups.

Fixed: what works in each state is stated, and both files now name the exception.

### Req-3: "Publish now" from the Queue had no outcome when it fails [fixed]

Nor was it said what the user confirms there.

Fixed: it asks for the same confirmation, takes the group out of the Queue, and is not tried again by itself.

### Req-4: A group with no photo left cannot say why in Groups [fixed]

PostRepository.listPosts (Posting) lists only posts with a photo or video in the album.

Fixed: the Queue page names that group until the user presses "Dismiss".

### Req-5: The acceptance setup ran out of groups [fixed]

A group makes one post ever, and the five checks shared three groups.

Fixed: the setup has nine, and each check takes new ones.

### Req-6: Another account connected while the Queue runs [fixed]

"Stays paused" covered only a Queue that had already paused.

Fixed: the Queue pauses whenever another account is connected while groups are queued.

### Req-7: The looks after a lost answer had no times [fixed]

The outage retries had times, but it was unclear what they ran from.

Fixed: both use 5 minutes, 30 minutes and 2 hours after the first try. What happens when the next posting time comes first is stated too.

### Req-8: The wireframes for approving and the Inbox were not linked [fixed]

They also draw two things no requirement named: the next date in Settings, and the queued groups in an empty Inbox.

Fixed: both are linked, and both are required.

### Req-9: The Immich check expected an unpromised message [fixed]

The requirements said nothing of what the Queue shows between tries.

Fixed: the Queue says why and when it tries again, and the check goes by the time it gives.

### Req-10: What opens after the last group is approved [fixed]

Fixed: the Queue opens.

### Req-11: The delivery plan was behind D16 [fixed]

Fixed: its Inbox row names the group left unsent after the last try.

### Req-12: Two links pointed at headings that are gone [fixed]

Fixed: the links in Settings and Ungrouped point at the new headings.

### Req-13: The cause named for the sleep check was not recorded [fixed]

Fixed: that Docker sets its clock right after the computer wakes is now an assumption, with its consequence.

### Req-14: "Edited" may be wider than the user expects [fixed]

FoundPhotoBuilder.buildVersion (Posting) adds Immich's time of change for a photo edited there. A new description may change it.

Fixed: recorded as an assumption, with what Cullgull would compare instead.
