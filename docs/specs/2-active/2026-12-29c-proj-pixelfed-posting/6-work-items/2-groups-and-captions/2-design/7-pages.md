---
created: 2027-01-01
updated: 2027-01-01
---

# The Pages and Times

What each page shows and says, where later features add to it, and how a time is written. The [wireframes](wireframes/1-index.md) draw them.

## Addresses And The Bar

The address after the # says which page shows, so the browser's Back button works and the server needs no new path. #/groups is Groups, #/groups/12 is the page of the group whose post ID is 12, and anything else is Groups.

PageBar (Posting, new) sits in the header, between the name and the account. Its list of pages holds Groups alone, and each later page adds a line to it. It shows once an account has been connected.

## Groups

The album box and "Refresh" come first, then the list. Each row leads to its group, and gives its name and a line such as "5 photos, 1 video left out".

| When                         | The page says                                                                                                                                                  |
|------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| No album is chosen           | Choose the album to post from. Photos outside it are never shown here. "Refresh" is disabled                                                                   |
| The album was read           | Read from Immich on {moment}                                                                                                                                   |
| It holds no group            | No group in this album yet. Tag its photos like {example}, then press "Refresh".                                                                               |
| A tag holds strays           | {n} photos are tagged {tag}, which does not fit {shape}. Tag them like {example}, then press "Refresh". For one photo it says "1 photo is tagged" and "Tag it" |
| The limits could not be read | Could not read the limits of {host}. The ones shown are from an earlier refresh.                                                                               |
| A photo has two tags         | In the row, in orange: "5 photos, one has two tags", or "{m} have two tags". It comes before "1 video left out"                                                |

A photo has two tags when PostChecker (Posting, new) would name it: it is in another group too, or has a tag below this one's.

## The Page of a Group

From the top: the name with its count and "Refresh", the problems, the photos with their alt text, and the caption. When a refresh no longer finds the group, it says "This group is no longer in the album." above a link, "All groups".

Later features add to it, and nothing is drawn for them until then. GroupPage (Posting, new) works out the problems once, so that their buttons can be off for the same reasons.

| Where                        | Added later                          | By                                                                        |
|------------------------------|--------------------------------------|---------------------------------------------------------------------------|
| Before "Refresh", in its row | Take out of the group                | [Ungrouped](../../5-ungrouped/index.md)                                   |
| Over a photo                 | Already published on                 | [Publishing](../../3-publishing/index.md)                                 |
| Beside the caption's label   | Suggest another                      | [Suggested text and Inbox](../../7-suggested-text-and-inbox/index.md)     |
| A row of its own, at the end | Approve for publication, Publish now | [Queue and schedule](../../6-queue-and-schedule/index.md), and Publishing |

## Times

ZonedTimes (Posting, new) is the one place that writes a time. It holds the zone, which is the browser's until [Queue and schedule](../../6-queue-and-schedule/index.md) gives it the saved one.

- A moment is "Fri 1 January 2027, 18:00 Europe/Paris (UTC+1)". In winter London's ends in "(UTC+0)".
- A day is "3 August 2027 Europe/Paris". AccountSummary (Posting) writes the day access expires so, in all three lines that have one.
