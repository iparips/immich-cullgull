---
created: 2026-12-29
updated: 2027-01-01
---

# Decisions: Posting to Pixelfed

## Table of Contents

1. [P2: May a photo that was already published go out again in another group?](#p2-may-a-photo-that-was-already-published-go-out-again-in-another-group-resolved-2027-01-01)
2. [P1: Into which features is the work split?](#p1-into-which-features-is-the-work-split-resolved-2027-01-01)
3. [D1: Does the Posts page start on this computer only, or open from the phone from the first version?](#d1-does-the-posts-page-start-on-this-computer-only-or-open-from-the-phone-from-the-first-version-resolved-2026-12-29)
4. [D5: May suggested text be published without a separate approval?](#d5-may-suggested-text-be-published-without-a-separate-approval-resolved-2026-12-31)
5. [D6: In which order are the parts built?](#d6-in-which-order-are-the-parts-built-resolved-2026-12-31)
6. [D7: What does the review of a group end in?](#d7-what-does-the-review-of-a-group-end-in-resolved-2026-12-31)
7. [D8: When does the Posts page name the time zone?](#d8-when-does-the-posts-page-name-the-time-zone-resolved-2026-12-31)
8. [Assumptions](#assumptions)

D4 is now with [Settings](../6-work-items/4-settings/1-requirements/3-decisions.md), and D9 with [Ungrouped](../6-work-items/5-ungrouped/1-requirements/3-decisions.md).

## P2: May a photo that was already published go out again in another group? [resolved 2027-01-01]

### Decision

Option 1, with a link to each earlier post. The user: "yes, but it's good to tell the user when it's gone out before - perhaps linking to the relevant posts".

### Problem

A photo in two groups stops both. Nothing says whether a published group still counts, since it has moved to the History.

Scenario: a photo of a tram went out in Lisbon trams. Months later the user tags it for Best of the year too.

### Option 1: Yes, After A Warning

The group's page marks the photo "Already published on" with the date, and the group can still go out.

Pros
- A photo can be shown again on purpose, and never by accident without a sign of it.

Cons
- A user who misses the mark posts it twice.

### Option 2: No

The group is stopped until the photo is taken out of it.

Pros
- No photo is ever on Pixelfed twice.

Cons
- A collection of earlier photos can never be posted.

### Recommendation

Option 1: the user reviews every group, so the mark is seen before anything goes out.

## P1: Into which features is the work split? [resolved 2027-01-01]

### Decision

Option 1, seven features, with Ungrouped built before Publishing. The user: "I don't plan to be doing the tagging in Immich. I'll be doing it in Cullgull."

The first release is Groups and captions, Ungrouped, then Publishing. It waits for one more large feature than the option says, and the user never tags in Immich. Until Settings is built, the key for posting stays in .env, and needs tag.create and tag.asset from Ungrouped on.

### Problem

The user asked for the whole flow to Pixelfed as soon as possible, with the rest as enhancements. The earlier split put Settings and Ungrouped before the first post, and held Mistral's suggestions and the Inbox inside "Groups and captions".

Scenario: the user wants to publish one real group before the Queue, the Inbox or Mistral exist.

### Option 1: Seven Features

The [feature map](2-feature-map.md). Suggested text and the Inbox become a feature of their own, and the first three features give the whole flow.

Pros
- Two features, Groups and captions and Publishing, stand between now and the first post. Both have a design to revise rather than start.

Cons
- Until Ungrouped is built, the user tags each group by hand in Immich, and until Settings is, the key stays in .env.

### Option 2: Six Features

Suggested text and the Inbox stay inside Groups and captions.

Pros
- One review and one build fewer.

Cons
- The first post waits for Mistral and the Inbox, which it does not need.

### Recommendation

Option 1: it is the shortest way to a real post.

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

## D5: May suggested text be published without a separate approval? [resolved 2026-12-31]

### Decision

No. The user: "keep approve text". "Publish" stays off until the user has pressed "Approve text", so no text goes out unread, and several groups can be reviewed now and published later. The other choice was to let "Publish" count as approval. [D7](#d7-what-does-the-review-of-a-group-end-in-resolved-2026-12-31) replaces the button.

## D6: In which order are the parts built? [resolved 2026-12-31]

### Decision

Settings, Ungrouped, groups with suggested text and the Inbox, then publishing. Hundreds of photos are too many to tag by hand in Immich, so grouping comes before the first post. The Queue and its schedule follow publishing, which they use.

On 2026-12-31 the user then asked for "a features breakdown that would give us pixelfed and to end flow asap adding the rest as enhancements". That sets aside the order above. [P1](#p1-into-which-features-is-the-work-split-resolved-2027-01-01) settles the first release.

## D7: What does the review of a group end in? [resolved 2026-12-31]

### Decision

Two equal buttons, "Approve for publication" and "Publish now". The user: "I want to edit and prep the publication pipeline in bulk ahead of time, and then let it trickle through over the course of weeks or months." This brings the schedule forward from a later milestone.

"Approve text" is gone. The rule behind D5 stands: no text goes out unless the user approved it on the group's page or in the Queue.

## D8: When does the Posts page name the time zone? [resolved 2026-12-31]

### Decision

Always. The user: "always surface tz to the user, so there is no doubt about what happened and when, and same for the future publication dates." The other choice was to name it only when the browser is in another zone than the one saved.

## Assumptions

- The user's server runs Pixelfed v0.15.2 or v0.16.0-beta1, whose source these requirements were checked against. On an older one, the check for a lost answer still works, but the server may not recognise a repeated request.
