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
```

```text
writes the tag, then one bullet per pick
puts the address in the brackets when there is one, though there is a source
puts the source there when there is no address
leaves the brackets out when there is neither
escapes each markdown character in the name, summary and source
escapes a pair of = or %, and leaves a single one
leaves the address as it is
```

PicksMarkdown.buildLines is covered through PicksMarkdown.build.

## PicksReport

### describe

Test file: src/page/hooks/weekly-picks/tests/picks-report.test.ts, new

```text
one line for each of: no picks, some without, some unusable, some kept, not merged
```

```text
says nothing when every screenshot gave a pick and repeats were merged
says that nothing was found in any, and gives no count
counts those without a pick, out of all sent
counts those whose answer could not be used, out of all sent
counts those kept, out of all sent
says that a thing may be listed twice when repeats were not merged
```

## useCopyAndDelete

Covered through CopyAndDeleteButton in [7-views.md](7-views.md), the only place that uses it.
