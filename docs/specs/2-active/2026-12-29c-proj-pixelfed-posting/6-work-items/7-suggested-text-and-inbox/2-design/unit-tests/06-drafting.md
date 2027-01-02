---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Drafting

Test files are in src/posting/drafting/tests.

## GroupDrafter

Test file: group-drafter.test.ts, against aDraftingSide

### draftMade

```text
tick on
  new group: writes its alt texts, then its caption
  tag made before, with a typed caption: writes its alt texts alone
tick off: asks nothing, and the group stays new
```

### draftOpened

```text
new group
  tick on: writes all its texts
  caption typed before it was opened: writes its alt texts alone
  tick off: asks nothing, now or when it is opened again with the tick on
group with typed text from before the feature: asks nothing
group written before
  photo not seen: writes its alt text alone
  nothing new: asks nothing
failed group with a photo not seen: asks nothing, and "Try again" writes it too
locked group: asks nothing
```

### draftAdded

```text
group written before
  new photo: writes its alt text alone
  photo taken out before its text was written, and added again: writes it
group never drafted: asks nothing
```

### draftAnother

```text
group with a typed caption and one typed alt text: writes the caption and the other alt text
suggestion undone before: sends it as lastText
group being written: starts nothing
no key: throws PostingRefusal.noMistral
group with no photo: throws PostingRefusal.notHere
```

### draftAgain

```text
failed group: writes what was not written, and no more
group whose missing text was typed since: asks nothing, and the typed text stays
no key: throws PostingRefusal.noMistral
```

### recover

```text
post cut off while writing: fails, with its message, and nothing is sent
none cut off: logs nothing
```

## DraftRunner.run

Test file: draft-runner.test.ts, against aDraftingSide

```text
four photos: asks five times, the caption last, with the alt texts just written
second photo refused: keeps the first text, saves the failure, and asks no more
error nobody expected: saves the general message, and logs its name alone
state that cannot be saved: resolves all the same
three groups at once: the third waits for one of the others
```
