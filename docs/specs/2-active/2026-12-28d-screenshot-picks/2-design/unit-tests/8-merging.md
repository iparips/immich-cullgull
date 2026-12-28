---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Merging Repeats

In the first commit, in new files under src/server/weekly-picks/tests.

## MergeAnswer

### check

Test file: merge-answer.test.ts

```text
repeats is a list, each with a name and one point or more
each has two or more whole numbers, from 1 to the count
no number twice
any of these fails -> null
```

```text
returns the repeats of a sound answer
returns an empty list when nothing repeats
returns null
  when repeats is not a list
  when a name is empty, there are no points, or a point is not a string
  when an item has one number
  when a number is not whole
  when a number is 0, or above the count
  when a number appears twice, in one item or in two
```

## PickMerger

### mergeRepeats

Test file: pick-merger.test.ts

```text
fewer than two picks -> as they are, merged, nothing asked
repeats = MergeAnswer.check(askForJson(numbered picks))
null -> as they are, not merged
else each repeat replaces its first pick, and its other picks go
```

```text
one pick
  returns it as merged, and asks nothing
several picks
  asks with their numbers, names and summaries, and no photo ID or address
  puts a merged pick in the first one's place, with every screenshot
  takes the first address and the first source found among the merged
  keeps a pick that the answer leaves out
  returns them unchanged and unmerged when the answer breaks a rule
```
