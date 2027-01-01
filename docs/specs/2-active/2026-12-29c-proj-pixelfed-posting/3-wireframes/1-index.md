---
created: 2026-12-31
updated: 2027-01-01
---

# User Flows

Each picture is one feature, and each arrow is what the user does next. They show the layout, labels and order of the controls, with made-up names. Sizes, spacing and exact colours are the builder's.

- A blue button is the next step.
- A dashed outline is a disabled button.
- Orange marks what needs the user.
- A box with a cross is a photo.
- A blue outline around text marks a suggestion nobody has checked.

The layout is new: Inbox, Ungrouped, Groups, Queue, History and Settings are separate pages. The wireframes of Connecting Pixelfed and Publishing show the earlier layout, with everything on one page. Instagram is a later milestone, and is not drawn.

The wireframes leave the time zone out of dates and times. The page always shows it, per [Dates and times](../2-requirements/1-requirements.md#dates-and-times).

## Table of Contents

1. [Setting It Up](#setting-it-up)
2. [Changing Settings Later](#changing-settings-later)
3. [Inbox](#inbox)
4. [Ungrouped](#ungrouped)
5. [Reviewing Groups](#reviewing-groups)
6. [Publishing](#publishing)

## Setting It Up

![From the first visit to a connected account, and a refused key](2-settings-setup.svg)

## Changing Settings Later

Five separate cases: a new tag pattern, one that cannot work, access that is about to expire, the posting times, and a group's page while suggestions are off.

![A new tag pattern with its warning, a pattern without a title, access about to expire, the posting times, and a group with no suggested text](3-settings-changes.svg)

## Inbox

![What needs the user, one group opened, and nothing left](4-inbox.svg)

## Ungrouped

Selecting works as on the culling page. The last two are cases of their own: posting a published photo again, and looking closer.

![Selecting loose photos, naming their group, and carrying on](5-ungrouped.svg)

## Reviewing Groups

The last four are cases of their own: a photo taken out, one that was already published, the confirmation that says so, and Mistral failing.

![Suggested text reviewed and corrected, then approved for publication or published now, a photo taken out, and a photo already published](6-groups.svg)

## Publishing

The first two rows are the Queue, which publishes on schedule. The last two are "Publish now".

![The Queue, its order and what can go wrong, then publishing at once](7-publishing.svg)
