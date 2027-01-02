---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Races

Test file: src/posting/drafting/tests/drafting-races.test.ts, against aDraftingSide. Each test has aFakeMistral hold an answer back, does something meanwhile, then lets it go. One for each row of [the table](../3-keeping-text.md#races).

```text
caption typed while it is being written
  stays, and the alt texts are still written
caption typed as the last text awaited, and Mistral then fails
  the post is idle, with no failure
photo taken out, and the question on it then fails
  the other texts are still written
late save that repeats the stored caption
  the suggested caption is saved
photo taken out while its text is being written
  its text is dropped, and the others are written
photo moved past the limit by a new order
  its text is dropped
last photo taken out
  the post is idle, and nothing more is asked
photo added to a group being written
  the same run writes its text
review ended while a text is being written
  the text is dropped, and nothing more is asked
review ended, and asked for again before the first answer comes
  the first answer is dropped, and the second run writes every text
post locked while a text is being written
  the text is dropped
restart while a text is being written
  the post is failed, and "Try again" writes the rest
```

## ConfirmedPostPublisher.publish

Test file: src/posting/publishing/tests/confirmed-post-publisher.test.ts, against aPublishingSide

```text
confirmed text that differs from a suggestion saved since
  sends what was confirmed, and keeps it as typed
confirmed content with suggested text
  ends the review, also when the publish then fails
other photos than the server's
  throws, and the review stays open
```

Its tests of today stay. aPublishingSide gives it a real TextRepository.
