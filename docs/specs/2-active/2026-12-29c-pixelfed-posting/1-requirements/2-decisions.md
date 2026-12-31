---
created: 2026-12-29
updated: 2026-12-31
---

# Decisions: Posting to Pixelfed by Hand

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

Option 1: nothing publishes without a button press yet. Tailscale must arrive before Instagram, whose sign-in needs an HTTPS address.

## D4: What does the tag of a group look like? [resolved 2026-12-31]

### Decision

The user sets the whole tag in Settings, as a pattern with placeholders. The user: "tag prefix should be fully specified in settings without any hardcoding." The page suggests cullgull/{year}-{month}/{title}. This replaces the fixed shape settled as D2 in [groups and captions](../2-sub-specs/2-groups-and-captions/1-design/4-decisions.md). The other rules of D2 stand.

## D5: May suggested text be published without a separate approval? [resolved 2026-12-31]

### Decision

No. The user: "keep approve text". "Publish" stays off until the user has pressed "Approve text", so no text goes out unread, and several groups can be reviewed now and published later. The other choice was to let "Publish" count as approval.

## D6: In which order are the parts built? [resolved 2026-12-31]

### Decision

Settings, Ungrouped, groups with suggested text and the Inbox, then publishing. Hundreds of photos are too many to tag by hand in Immich, so grouping comes before the first post.

## Assumptions

- Every post is public. The user has an account to share photos from, and deletes a post on Pixelfed if it is wrong. If test posts should stay hidden, the page needs a choice of who can see each one.
- The user's server runs Pixelfed v0.15.2 or v0.16.0-beta1, whose source these requirements were checked against. On an older one, the check for a lost answer still works, but the server may not recognise a repeated request.
- Pixelfed accepts a return address starting with http:// and ending in .localhost. Neither version's source refuses one. If a server refuses, the sign-in needs a code the user copies across by hand.
- Immich's preview keeps its default size, at least 1440 pixels on the short side unless the photo is smaller. That covers what Pixelfed shows. If the setting was lowered in Immich, posts look softer.
- Immich's record names the camera of an edited photo as well as an unedited one. If it does not, that photo is posted without camera details.
