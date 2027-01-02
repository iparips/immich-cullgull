---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Page

All paths are in src/posting/page, but the first.

## Table of Contents

1. [PostsApi](#postsapi)
2. [InboxLister.listLines](#inboxlisterlistlines)
3. [GroupReasonFinder.find](#groupreasonfinderfind)
4. [ReviewPlace.describe](#reviewplacedescribe)
5. [AccessLine.describe](#accesslinedescribe)
6. [TypedTexts](#typedtexts)
7. [useAddress](#useaddress)
8. [usePosts](#useposts)
9. [GroupSuggestions.hasProgressOf and useProgressPoll](#groupsuggestionshasprogressof-and-useprogresspoll)

## PostsApi

Test file: src/posting/page-api/tests/posts-api.test.ts

```text
openGroup, suggest, undoSuggestion, readSuggestions, saveSuggests: each calls its route, with its body
```

## InboxLister.listLines

Test file: inbox/tests/inbox-lister.test.ts

```text
access expiring, expired or unreadable: comes first, with "Connect again"
access connected, or not read yet: has no line
loose photos: says how many, and how many have a tag that fits no group
more stray tags than loose photos: says no more than there are
no stray tag: has no reason
no loose photo: has no line
groups: come in order, each with its first photo, and without those that need nothing
```

## GroupReasonFinder.find

Test file: inbox/tests/group-reason-finder.test.ts

```text
failed or unknown post: gives that, before a problem
publishing: gives null
being written
  no caption: gives null
  photo in two groups: gives that problem
Mistral failed
  text missing: gives the failure, before the missing caption
  every text filled: gives the next reason
caption too long, and to review: gives the problem
to review: gives the review
nothing of those: gives null
```

## ReviewPlace.describe

Test file: tests/review-place.test.ts

```text
second of three to review, among others: gives 2 of 3 groups to review
only one to review: gives 1 of 1 group to review
group not to review: gives null
```

## AccessLine.describe

The tests of AccountSummary in views/tests/app.test.tsx cover it, as today.

## TypedTexts

Test file: hooks/tests/typed-texts.test.ts

```text
forget: drops the texts that equal those sent, and keeps one typed since, and another post's
layOver: takes the mark off a text it covers, and off no other
```

## useAddress

Test file: hooks/tests/use-address.test.ts

```text
#/inbox, no hash, or one not known: gives the Inbox
#/groups: gives Groups
```

## usePosts

Test file: hooks/tests/use-posts.test.ts

```text
suggest: sends the texts on the screen, then shows the answer with the new caption
suggest refused: throws, and the typed text stays
openGroup that fails: shows no failure
undoSuggestion, saveSuggests: show the answer
```

## GroupSuggestions.hasProgressOf and useProgressPoll

Test file: hooks/sending/tests/use-progress-poll.test.ts, renamed with its tests of today

```text
group being written: reads after two seconds, and not the view while the number stays
number of texts to go changed, or the writing ended: reads the view
one group publishing and another being written: reads each second
```
