---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Filters In An Address

## PhotoFilter

### parse

Test file: src/culling/tests/photo-filter.test.ts

```text
each part known: kept, otherwise not set
```

```text
every mark, both orientations, and a year of four digits
  are kept
an unknown mark, such as "constructor", an unknown orientation, or a year that is not four digits
  counts as not set, and leaves the others
```

## GridSearch

### parse and format

Test file: src/page/address/tests/grid-search.test.ts (new)

```text
format writes show, year, orientation and month, each only when set
month is set only when it differs from GridArrangement.start
```

```text
no filter, each filter alone, and all of them
  parse gives back what format wrote
an album by month, and the timeline not by month
  write month=on and month=off
an album not by month, and the timeline by month
  write nothing
month=maybe
  is as the album starts
```
