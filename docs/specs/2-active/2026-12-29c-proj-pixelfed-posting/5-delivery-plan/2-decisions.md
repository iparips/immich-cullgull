---
created: 2027-01-01
updated: 2027-01-01
---

# Decisions: Delivery Plan

## P4: Does the first release have a button that asks Mistral for a caption? [resolved 2027-01-01]

### Decision

Option 1, no button in the first release. The user: "go with the recommendation".

### Problem

The first release lets the user group photos, type their text and publish them. Everything Mistral does comes in the next round of work, as Suggested text and Inbox. When describing what the group's page should offer, the user listed a button that proposes a caption, which would put a part of Mistral in the first release.

Scenario: the first release is in use, and the user opens a group of five tram photos with an empty caption.

### Option 1: No, It Comes With The Rest Of Mistral's Work

The user types the caption. One round later, Mistral has filled in the caption, hashtags and alt text before they open a group.

Pros
- The first release comes sooner, and its design has nothing to add.

Cons
- Every caption is typed by hand until the next round is done.

### Option 2: Yes, A Button For The Caption Alone

The user presses "Propose caption", and corrects what Mistral wrote. Hashtags and alt text are still typed.

Pros
- Help with captions from the first post on.

Cons
- The first release takes longer: it needs the Mistral key, the photos' descriptions from Immich, and what to show when Mistral fails.
- The button is partly redone one round later, when Mistral fills in all the text by itself.

### Recommendation

Option 1: the wait is a single round, and the full version replaces the button.

## P3: Once posts can be published by hand, what is built next: posting on a schedule, or having Mistral write the text? [resolved 2027-01-01]

### Decision

Option 2, Mistral's text first. The user: "I'd go with Mistral first." The schedule follows it, then Settings.

### What The First Release Is

The first version in which the user can take photos from Immich to Pixelfed without leaving Cullgull. It is four features, of which the first is built:

1. Connecting Pixelfed: sign in to the user's account. Built.
2. Groups and captions: see each group of photos as it will be posted, and type its caption and alt text.
3. Ungrouped: select loose photos from the album and make them a group.
4. Publishing: press "Publish now", and see past posts in a History.

It posts one group at a time, when the button is pressed. It has no schedule, no text from Mistral, and no page for settings.

### Problem

Once the first release is in use, two parts of posting are still slow:

- Publishing: a group goes out when the button is pressed, and at no other time. To spread posts over weeks, the user has to come back for each one.
- Writing: every caption, hashtag and alt text is typed by hand.

Each has a feature that fixes it, and only one can come first. Both get built either way, so the choice is which one the user lives without for longer.

Scenario: the user comes back from a trip with 60 photos, makes 12 groups of five, and wants one to go out every Monday, Wednesday and Friday for four weeks.

### Option 1: The Schedule First

The user types 12 captions and 60 alt texts, or leaves the alt text out. They press "Approve for publication" on each group and choose the three days and a time. The groups line up on a page called Queue, each with its date, and go out by themselves over the four weeks.

Pros
- The user is done after one sitting, which is the reason for the project.
- Problems with posting unattended, such as a computer asleep at posting time, show up early.

Cons
- All the text is typed by hand until the next feature is built.
- It is the larger of the two, so the first improvement takes longer to arrive.

### Option 2: Mistral's Text First

Mistral has written a caption, hashtags and alt text for all 12 groups by the time the user opens them. They correct the text and press "Publish now". For the other 11 groups they come back on 11 more days, or publish everything at once.

Pros
- The typing goes away first, and it grows with every photo.
- It is the smaller of the two. It also brings the Inbox, a page listing every group that still needs something.

Cons
- Posts can be spread out only by coming back for each one.
- Every new group's photos go to Mistral, which charges for them, from this earlier point on.

### Why Settings Is Not An Option Here

A third feature, Settings, comes last in both. It lets the user change the Immich key and the shape of the group tags on a page. Until then the key sits in the .env file and the tags have one fixed shape, and both work.

### Recommendation

Option 1: text can be typed in the same sitting, but nothing else lets the user walk away for four weeks. Choose Option 2 if writing the text is what would stop you from posting at all.
