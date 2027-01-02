---
created: 2027-01-02
updated: 2027-01-02
---

# Build Test Coverage: Suggested Text and Inbox

Coverage is strong: nearly every scenario in the test plan has a test, and what is left open is small. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A heading with no Gaps line has none worth a test.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Page["InboxPage, SuggestionRow, SettingsPage, CaptionBox [Posting, new in part]<br/>Responsibility: show what needs the user, and what Mistral wrote"]
    Inbox["InboxLister, GroupReasonFinder, ReviewPlace [Posting, new]<br/>Responsibility: find what needs the user"]
    Hooks["usePosts, useGroupTexts, useProgressPoll, useOpenedGroup, usePublishing [Posting, new in part]<br/>Responsibility: keep unsaved text, and follow the writing"]
    Routes["SuggestionController, SettingsController, GroupingController [Posting, new in part]<br/>Responsibility: answer the page"]
    View["SuggestionViewBuilder, GroupViewBuilder [Posting, new in part]<br/>Responsibility: tell the page who wrote each text"]
    Publisher["ConfirmedPostPublisher [Posting]<br/>Responsibility: end the review, then publish"]
    Drafter["GroupDrafter, DraftRunner, DraftPlan [Posting, new]<br/>Responsibility: decide what Mistral writes, and drop late answers"]
    Writers["AltTextWriter, CaptionWriter, TrendingTagFinder [Posting, new]<br/>Responsibility: ask for one text"]
    Keepers["TextRepository, SuggestionRepository, SuggestionSettings [Posting, new]<br/>Responsibility: keep each text, who wrote it, and the tick"]
    Mistral["MistralRequestSender, MistralSettings [Shared, new in part]<br/>Responsibility: send a question to Mistral"]

    Page --> Inbox
    Page --> Hooks
    Hooks --> Routes
    Routes --> Drafter
    Routes --> Keepers
    Routes --> View
    Routes --> Publisher
    View --> Keepers
    Publisher --> Keepers
    Drafter --> Writers
    Drafter --> Keepers
    Writers --> Mistral
```

Arrows: uses-relationship (client to supplier).

## Deciding And Writing

### GroupDrafter.draftMade, draftOpened, draftAdded, draftAnother, draftAgain and recover

```text
[y] made: a new group, a typed caption kept, the tick off, no photo yet; asked without a key
[y] opened: new, typed before, seen with the tick off, from before the feature, a photo not seen, nothing new, failed, locked
[y] added: the added photos alone, a photo that came back, never drafted
[y] another: every text not typed, an undone one in other words, already writing, no photo
[y] again: what is missing and no more, nothing once it was typed
[y] recover, with and without a group cut off
```

### DraftRunner.run, DraftPlanReader.read and DraftPlan

```text
[y] alt texts, then the caption; two groups at once; a failure that cannot be saved
[y] while it writes: a text typed, a late save, a photo out, in or past the limit, a review ended, a lock, a restart
[y] no plan: locked, no photo, no post, no account; and what is awaited, untouched, unseen and replaceable
```

### AltTextWriter.write, CaptionWriter.write, DraftAnswer, HashtagLine.build, TrendingTagFinder.findTags and DraftFailure

```text
[y] what each question holds, the two minutes, and the text Mistral wrote before
[y] answers that cannot be used, tags that Pixelfed would not link, no trending tags
[y] each message for the page, and the name and status alone for the log
[n] an error that is null or undefined, which nothing in the code throws
```

## Keeping Text

### TextRepository, SuggestionRepository, SettingRepository, SuggestionSettings.read and the sixth migration

```text
[y] typed, confirmed and suggested text, undo in each case, the end of a review
[y] a run begun, begun again, ended, failed and cut off, and an earlier run ignored
[y] the tick never saved, off, and without a key; an old group with a caption, with alt text, and with neither
[n] an old group whose only alt text is of a photo that left
```

Gaps: the last one is Build-4 in [the review](4-review.md).

## Server And View

### SuggestionController, SettingsController, GroupingController, ConfirmedPostPublisher.publish and SuggestionViewBuilder.build

```text
[y] each request, a locked group, each body that cannot be read, and no drafting when Immich failed
[y] a confirmed text over a later suggestion, and the review left open when the photos are others
[y] what is awaited of sent and other photos, a failure that is over, the marks and undo
[n] undo when only a photo that left can go back
[i] TrendingTagReader and DescriptionReader in a running server, through DraftingFactory.build
```

Gaps: the undo is Build-5. DraftingFactory.build (Posting, new) has a test for the key, and its other wiring is checked by types.

## The Page

### useGroupTexts, SavedTextWriter.write, useProgressPoll, useOpenedGroup and usePublishing

```text
[y] saved, typed since, refused, sent along, equal to the view's, of a photo that is gone, the last one a failure waited for
[y] each pause, a failed read, a late answer, and the whole view only on progress; opened once, again when the photos change, and once the lock goes
[y] the text as it was when "Publish now" was pressed
```

### InboxLister.listLines, GroupReasonFinder.find, InboxPage, SuggestionRow and SettingsPage

```text
[y] access, loose photos, stray tags and groups in order, and each reason before the next
[y] no album, nothing to do, the photo, the warning, and both steps
[y] never asked, writing, written, failed, no key, locked, empty, reordered and refused; the tick saved, refused and without a key
[n] a line on access that is not first, or with no account
```

Gaps: InboxLister.listLines (Posting, new) always puts access first, and only for an account.
