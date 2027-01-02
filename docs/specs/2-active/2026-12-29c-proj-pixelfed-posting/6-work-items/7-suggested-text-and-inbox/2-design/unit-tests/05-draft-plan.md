---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: The Draft Plan

Test files are in src/posting/drafting/tests.

## DraftPlan

Test file: draft-plan.test.ts

### getTitle

```text
post with a title: gives it
post without one: gives the last part of its tag
```

### isAwaiting, findAwaitedPhoto

```text
awaited text, asked about by the last run: yes, and the first such photo is found
asked about by an earlier run: no, and none is found
post no longer writing: no
photo past the limit: no
```

### listUntouched, listUnseen, listReplaceable

```text
photos with no row, untouched, suggested, reviewed and typed
  listUntouched gives the first two, and the caption when nobody wrote it
  listUnseen gives the first
  listReplaceable gives all but the typed one, and the caption even when typed
```

### findLastSuggestion

```text
text undone or typed over since: gives what Mistral wrote
text Mistral never wrote: gives null
```

### hasFailed

```text
failed with a sent photo awaited: yes
failed with only a photo that is gone awaited: no
```

## DraftPlanReader.read

Test file: draft-plan-reader.test.ts

```text
post with more photos than the server takes: holds the first ones
post that is publishing, unknown or published: gives null
post with no photo, no such post, or no account: gives null
```
