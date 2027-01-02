---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Suggestions

## SuggestionRepository

Test file: src/posting/suggestions/tests/suggestion-repository.test.ts

### find, listSuggestions

```text
new post: find gives null, and it is not listed
```

### markSeen

```text
text without a row: becomes untouched
text with a row: stays as it is
```

### addAwaited

```text
post being written: the texts are awaited, and the run stays the same
```

### begin

```text
new post: is writing, those texts are awaited, and the run is the first
post written before: counts the run up, and what undo would bring back goes
failed post: its failure goes
```

### beginAgain

```text
failed post: keeps what is awaited and what undo would bring back, and counts the run up
```

### finish

```text
last run: the post is idle, and nothing is awaited
  untouched text not written: has no row any more
  text Mistral wrote once, and undone: keeps its row, with the last suggestion
earlier run: changes nothing
```

### fail

```text
last run: keeps the failure and what is awaited
earlier run: changes nothing
```

### failInterrupted

```text
one post writing and one idle: fails the first alone, and gives 1
```

## TextRepository

Test file: src/posting/suggestions/tests/text-repository.test.ts

### saveTyped

```text
text equal to the stored one: keeps its origin, and it stays awaited
other text: is saved as typed, and is no longer awaited
text emptied: counts as typed
last awaited text of a failed post: the post becomes idle
last awaited text of a post being written: the post stays writing
photo not in the post: throws PostingRefusal, and keeps no origin
```

### saveConfirmed

```text
blank text over a suggestion: counts as untouched
any other text that differs: counts as typed
```

### saveSuggested

```text
saves the text as suggested, keeps the one before, and the post is to review
```

### undo

```text
caption and alt text written by the last run: both come back, with their origins
  post not to review before the run: is not to review
  post to review before the run: still is
  its last suggestion: is still known
one of them typed since: it stays, the other comes back, and the post is still to review
post being written: changes nothing
```

### endReview

```text
suggested text: becomes reviewed, and nothing can be undone
post being written: becomes idle under another run, and nothing is awaited
new post: stays new
```
