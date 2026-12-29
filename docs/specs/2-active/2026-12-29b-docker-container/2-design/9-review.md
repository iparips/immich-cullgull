---
created: 2026-12-29
updated: 2026-12-29
---

# Design Review Notes

## Design Review

2026-12-29. Verdict: not ready, on two format breaches and three smaller gaps. All are fixed, so the stage is now ready. The reviewer ran no containers, so the stop, crash and saved-data results rest on the design session's trials.

### Des-1: The design had seven sections and no table of contents [fixed]

2-design.md was one line short of the file limit, so a table of contents did not fit.

Fixed: the build order and the container trial moved to 8-tasks.md, and 2-design.md has its table.

### Des-2: Methods named without their system [fixed]

Seven mentions in 3-interfaces.md and 6-unit-tests.md left out "(Server)".

Fixed: each carries it.

### Des-3: Compose reads .env even when it is mounted [fixed]

The design read as if mounting .env kept Compose's own reading out of it. A trial showed Compose refusing `a${b` and `"abc`, which Bun accepts.

Fixed: 7-decisions.md records it as an assumption, with what to do, and 4-container-files.md points there.

### Des-4: A stated input had no test [fixed]

The interfaces named a CULLGULL_IN_CONTAINER that is set to something other than 1, and no case covered it.

Fixed: the input is gone from the table, since only the Dockerfile sets the variable, and always to 1.

### Des-5: The diagram's first branch left out Hosting [fixed]

It was labelled as holding under `bun start` too, where Hosting (Server, new) will also be called.

Fixed: the branch now shows today alone, and a note says what Hosting answers under `bun start`.
