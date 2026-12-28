---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Weekly Picks Hooks

## useCopy

### copy

Test file: src/page/hooks/tests/use-copy.test.ts, new

```text
writeText works -> copied, true
else            -> failed, false
```

```text
returns true when the browser copied
returns false when it refused
```

The state it shows is covered by copy-name-button.test.tsx.

## useWeeklyPicks

Test file: src/page/hooks/weekly-picks/tests/use-weekly-picks.test.ts, new

```text
on opening and on tryAgain: readWeeklyPicks(screenshots, signal)
on closing: abort
```

```text
gives neither picks nor a failure while reading
gives the picks once read
gives the server's message when it refuses
tryAgain clears the failure and sends the same screenshots again
closing aborts the request, and an answer after that changes nothing
```

## PicksMarkdown

### build

Test file: src/page/hooks/weekly-picks/tests/picks-markdown.test.ts, new

```text
"#picks", then for each pick: "- name: summary" and "(address or source)"
a blank line between the two parts
"#quotes", then for each quote: "- "text" - author" and "(address or source)"
```

```text
writes the tag, then one bullet per pick
writes the quotes under their own tag, after a blank line
leaves out the part that is empty, and gives no lines when both are
leaves the dash out of a quote with no author
puts the address in the brackets when there is one, though there is a source
puts the source there when there is no address
leaves the brackets out when there is neither
escapes each markdown character in every text but the address
escapes a pair of = or %, and leaves a single one
leaves the address as it is
```

PicksMarkdown.buildLines is covered through PicksMarkdown.build, but for one case: each line holds the IDs of its own screenshots.

## PicksReport

### describe

Test file: src/page/hooks/weekly-picks/tests/picks-report.test.ts, new

```text
one line for each of: nothing at all, some with nothing, some unusable, some kept, not merged
```

```text
says nothing when every screenshot gave a pick or a quote and repeats were merged
says that nothing was found in any, and gives no count
counts those with nothing found, out of all sent
counts those whose answer could not be used, out of all sent
counts those kept, out of all sent
says that a thing may be listed twice when repeats were not merged
```

## useCopyAndDelete

Covered through CopyAndDeleteSection in [7-views.md](7-views.md), the only place that uses it.
