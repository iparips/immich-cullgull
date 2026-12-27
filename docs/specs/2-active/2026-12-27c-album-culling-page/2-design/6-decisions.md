---
created: 2026-12-27
updated: 2026-12-27
---

# Design Decisions

## D5: What is the page built with? [resolved 2026-12-27]

### Decision

The user chose all of it, as passed on by another Claude session: TypeScript and React, Bun set up like their other TypeScript repos, a repo of its own named immich-keepers, and open source under MIT.

The rest was left to the design:

- The server is TypeScript on Bun too, so it shares its types and test tool with the page.
- Tests run in Vitest, as in those repos. Python tests could not cover the zoom, memory and grouping rules, which run in the browser.
- Every quality gate those repos use comes across. A new repo has no old findings to clear, so the cost is copying files.

## D6: Does the page run from Immich's Compose file? [resolved 2026-12-27]

### Decision

No. The user put it in its own repo, and it starts with `bun start`. Immich then never depends on it, and the server can answer on 127.0.0.1 alone.

## D7: Where does this spec live? [resolved 2026-12-27]

### Decision

The user: in the immich-keepers repo, where it moved on 2026-12-27 once the design was complete. The build prompts use paths from that repo's root.

## D8: Do the personal details come out before the spec enters the new repo? [resolved 2026-12-27]

### Decision

Yes. The user: take them out, then create the local repo and move the spec there. Album names here are made up and library sizes are rough, so the first commit is safe to publish.

## D9: Does the user see and control what the memory limit does? [resolved 2026-12-27]

### Decision

Yes, in two ways. The user approved both during the build, as passed on by another Claude session:

- A photo the page opened below its true size says "Reduced detail".
- An optional FULL_SIZE_MEMORY_GB in .env sets the limit, 1.6 by default.

There is no memory gauge. The user asked about one and agreed to these instead, since browsers give no reliable figure for image memory.

## Assumptions

- Nothing is pushed to GitHub until the user says so. If the repo has no remote when the build is reviewed, the review ends without a pull request.
- A page holding about 6.5 GB for the largest groups, zoomed right in, is acceptable on the user's computer, which has plenty. The design expected 4 GB, before the finished page was measured. On a smaller one, FULL_SIZE_MEMORY_GB comes down and large groups open less sharply.
- The page is used in Chrome, where drawing was tested. If Safari or Firefox moves photos less smoothly, the budget is the first thing to lower.
- Looking up other albums takes about 2 seconds: one small search per album, 8 at a time, timed against the live server on 2026-12-27. A much larger library keeps the delete buttons disabled for longer.
- Nobody else removes photos from an album while it is being culled. A photo taken out of the album in Immich after the page loaded is still trashed with the rest.
- Copies of one scene have the same framing. If cropped copies are often compared, each photo needs an offset of its own.
