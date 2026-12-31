---
created: 2026-12-29
updated: 2026-12-31
---

# Decisions: Posting to Pixelfed

## Table of Contents

1. [D9: How does the user take one photo out of a group?](#d9-how-does-the-user-take-one-photo-out-of-a-group-open-blocking)
2. [D10: Into which parts is the rest of the work split?](#d10-into-which-parts-is-the-rest-of-the-work-split-open-blocking)
3. [D1: Does the Posts page start on this computer only, or open from the phone from the first version?](#d1-does-the-posts-page-start-on-this-computer-only-or-open-from-the-phone-from-the-first-version-resolved-2026-12-29)
4. [D4: What does the tag of a group look like?](#d4-what-does-the-tag-of-a-group-look-like-resolved-2026-12-31)
5. [D5: May suggested text be published without a separate approval?](#d5-may-suggested-text-be-published-without-a-separate-approval-resolved-2026-12-31)
6. [D6: In which order are the parts built?](#d6-in-which-order-are-the-parts-built-resolved-2026-12-31)
7. [D7: What does the review of a group end in?](#d7-what-does-the-review-of-a-group-end-in-resolved-2026-12-31)
8. [D8: When does the Posts page name the time zone?](#d8-when-does-the-posts-page-name-the-time-zone-resolved-2026-12-31)
9. [Assumptions](#assumptions)

## D9: How does the user take one photo out of a group? [open, blocking]

Blocks the design of Ungrouped and of the Groups page.

### Problem

The Posts page can make a group, and add photos to one. Nothing says how a photo leaves. "Undo" takes back only the latest grouping.

Scenario: the user grouped five photos as Night market yesterday. Today, reading the caption, they see that one of the five is from another evening.

### Option 1: A Button On The Group's Page

Each photo of a group not yet published has "Take out of the group". It takes the tag off in Immich, and the photo is back under Ungrouped. A queued group then has to be approved again.

Pros
- The mistake is put right where it is seen.

Cons
- One more button, and one more way a queued group can change.

### Option 2: In Immich Only

The user opens the photo in Immich, removes its tag, returns to the Posts page and presses "Refresh".

Pros
- Nothing to build.

Cons
- The user has to know which tag to remove, among all the photo's tags.

### Recommendation

Option 1: the page puts the tag on, so it should be able to take it off. The posting idea asks for this too.

## D10: Into which parts is the rest of the work split? [open, blocking]

Blocks every design but that of Settings.

### Problem

"Groups and captions" was one part of three. Since the requirements grew, it holds the prepared photos, typed text, Mistral's suggestions, the Groups page and the Inbox. "Ungrouped" also holds moving the culling grid to shared code.

Scenario: the user wants to try each part once it is built, before the next one starts.

### Option 1: Eight Parts

Connecting Pixelfed (built), Settings, Shared grid, Ungrouped, Groups and captions, Suggested text and Inbox, Publishing, Queue and schedule. The time zone moves from the last part to Settings, since the History needs it first. The user can try typed captions before Mistral is added, and check that culling still works before Ungrouped is built on its grid.

Pros
- Each part is small enough to design, build and review in one go.

Cons
- Two more designs, builds and reviews. The user sees nothing new after Shared grid.

### Option 2: The Six Parts As They Are

The user first sees captions, suggestions and the Inbox together, in one large part.

Pros
- Fewer handovers.

Cons
- The largest part is also the one whose old design changes most, so faults in it are harder to find.

### Recommendation

Option 1. It keeps the order settled on 2026-12-31: Settings, Ungrouped, groups with suggested text and the Inbox, publishing, then the Queue.

## D1: Does the Posts page start on this computer only, or open from the phone from the first version? [resolved 2026-12-29]

### Decision

Option 1. The user: "Keep it to computer." The phone is dropped altogether, not only from this version, and the page has no login until Tailscale arrives.

### Problem

The posting idea says the Posts page needs authentication, and gets it from Tailscale. Tailscale lets in only the user's own devices and tells the page who is asking. Cullgull's container has no Tailscale yet. The culling page has no login either: it answers only on the computer it runs on.

Scenario: the user has tagged four photos and wants to publish them for the first time.

### Option 1: This Computer Only, With Tailscale Added Later

The user opens the Posts page on the computer and publishes. There is no login, as on the culling page.

Pros
- The first post comes sooner, and a fault in it cannot come from Tailscale.

Cons
- Until Tailscale arrives, anyone at the computer can publish, and so could any program or Docker container running on it.
- The page cannot be opened from the phone.

### Option 2: Tailscale From The First Version

The user first creates a Tailscale key, adds it to .env and approves the container as a device. Then they publish, from the computer or the phone.

Pros
- Only the user's own Tailscale account can open the page, from the first post on.

Cons
- Tailscale has to run inside the container, which is as much new work again before anything is posted.

### Recommendation

Option 1: nothing publishes without a button press yet. (Since [D7](#d7-what-does-the-review-of-a-group-end-in-resolved-2026-12-31) a schedule does, but only groups the user approved on this computer.) Tailscale must arrive before Instagram, whose sign-in needs an HTTPS address.

## D4: What does the tag of a group look like? [resolved 2026-12-31]

### Decision

The user sets the whole tag in Settings, as a pattern with placeholders. The user: "tag prefix should be fully specified in settings without any hardcoding." The page suggests cullgull/{year}-{month}/{title}. This replaces the fixed shape settled as D2 in [groups and captions](../2-sub-specs/2-groups-and-captions/1-design/4-decisions.md). The other rules of D2 stand.

## D5: May suggested text be published without a separate approval? [resolved 2026-12-31]

### Decision

No. The user: "keep approve text". "Publish" stays off until the user has pressed "Approve text", so no text goes out unread, and several groups can be reviewed now and published later. The other choice was to let "Publish" count as approval. [D7](#d7-what-does-the-review-of-a-group-end-in-resolved-2026-12-31) replaces the button.

## D6: In which order are the parts built? [resolved 2026-12-31]

### Decision

Settings, Ungrouped, groups with suggested text and the Inbox, then publishing. Hundreds of photos are too many to tag by hand in Immich, so grouping comes before the first post. The Queue and its schedule follow publishing, which they use.

## D7: What does the review of a group end in? [resolved 2026-12-31]

### Decision

Two equal buttons, "Approve for publication" and "Publish now". The user: "I want to edit and prep the publication pipeline in bulk ahead of time, and then let it trickle through over the course of weeks or months." This brings the schedule forward from a later milestone.

"Approve text" is gone. The rule behind D5 stands: no text goes out unless the user approved it on the group's page or in the Queue.

## D8: When does the Posts page name the time zone? [resolved 2026-12-31]

### Decision

Always. The user: "always surface tz to the user, so there is no doubt about what happened and when, and same for the future publication dates." The other choice was to name it only when the browser is in another zone than the one saved.

## Assumptions

- Every post is public. The user has an account to share photos from, and deletes a post on Pixelfed if it is wrong. If test posts should stay hidden, the page needs a choice of who can see each one.
- The user's server runs Pixelfed v0.15.2 or v0.16.0-beta1, whose source these requirements were checked against. On an older one, the check for a lost answer still works, but the server may not recognise a repeated request.
- Pixelfed accepts a return address starting with http:// and ending in .localhost. Neither version's source refuses one. If a server refuses, the sign-in needs a code the user copies across by hand.
- Immich's preview keeps its default size, at least 1440 pixels on the short side unless the photo is smaller. That covers what Pixelfed shows. If the setting was lowered in Immich, posts look softer.
- Immich's record names the camera of an edited photo as well as an unedited one. If it does not, that photo is posted without camera details.
