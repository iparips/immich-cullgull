---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Views

All paths are in src/posting/page.

## GroupSuggestions.hasProgressOf and useProgressPoll

Test file: hooks/sending/tests/use-progress-poll.test.ts, renamed with its tests of today

```text
group being written: reads after two seconds, and not the view while the number stays
number of texts to go changed, or the writing ended: reads the view
one group publishing and another being written: reads each second
```

## useOpenedGroup

Test file: hooks/suggesting/tests/use-opened-group.test.ts

```text
page opened: tells the server once, and not again when the same group comes back in a new view
photo joined, or another order: tells it again
locked group: tells nothing
```

## App, PageBar and InboxPage

Test file: views/inbox-pages/tests/inbox-page.test.tsx, and views/tests/page-bar.test.tsx for the bar

```text
no hash: shows the Inbox, with its number in the bar
line of a group: leads to its page, and "Connect again" connects to the same server
nothing to do: says "Nothing needs you."
no album: leads to Groups to choose one
```

Tests in app.test.tsx that open Groups without a hash name it from now on.

## SuggestionRow, CaptionBox, SavedTextBox, PhotoCard and GroupHeading

Test file: views/group-pages/tests/suggested-text.test.tsx. useSuggesting is covered here.

```text
nothing written yet: offers "Suggest with Mistral"
written: offers "Suggest another", and "Undo suggestion" when there is something to undo
being written: says how many texts are to go, and the button is off
failed: says why, and offers "Try again"
no key: the button is off, and says what to add
locked, reordered or empty group: the button is off
server refuses: shows its reason
suggested text: its box is marked, and typing takes the mark off
to review: says so beside Caption and in the heading
```

## PublishDialog

Test file: views/sending/tests/publish-dialog.test.tsx

```text
suggestion that comes while it is open: is not sent
```

## SettingsPage

Test file: views/tests/settings-page.test.tsx

```text
tick taken off: saves it
save refused: the tick goes back, with the reason
no key: the tick is off, and says what to add
```
