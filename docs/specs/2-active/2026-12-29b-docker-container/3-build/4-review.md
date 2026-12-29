---
created: 2026-12-29
updated: 2026-12-29
---

# Build Review Notes

## Build Review

2026-12-29. Verdict: ready. The review changed no code, so the build stays ready. It covers the changes from commit 9103327 to 96bb86f. The last of these, the Makefile, landed after the first pass and was reviewed on its own.

No findings.

### Checks

| Check             | Result                                                                                                          |
|-------------------|-----------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass: the class, the changed lines, the container files, the Makefile and the docs match the design             |
| Unrequested edits | Pass: every changed line is one the design names                                                                |
| New branch tests  | Pass: every new branch is tested. See [the coverage](5-review-test-coverage.md)                                 |
| Leftovers         | Pass: no TODOs, debug logging, local paths or private details                                                   |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                               |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                             |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores              |
| Line moves        | Pass: the handoff lists no cleared findings. The Env type moved to the file that both of its readers can import |
| Gate              | Pass: bun run build, with 1920 tests in 209 files and 236 modules bundled                                       |

### Checked Beyond The Gate

These ran in a throwaway copy of commit 06864c0, with its own project name and ports, against a fake Immich. Commit 96bb86f changes only a comment in the container files.

- With the key missing, the container kept restarting and logging the message. Once .env was fixed, the page answered about 27 seconds later, since Docker waits longer after each failed start.
- An .env replaced by a new file, as many editors save, took effect after `docker compose restart`.
- The start line named host.docker.internal for an address written as localhost and as 127.0.0.1. GET /api/albums reached the fake Immich.
- GET / gave 200 for cullgull.localhost and localhost:2285, and 403 for another name. A PUT from another website gave 403. One with a matching Origin passed the guard, then gave 404 because its path has no route.
- The computer's own network address refused connections on both published ports.
- The image's app folder held neither .env nor state.
- A line added to a state file was still there after down and up.
- After Bun was killed, the page answered again within a second. `docker stop` took 0.2 seconds, with exit code 143.
- With no .env, Compose stopped with "bind source path does not exist".

In a second copy, of commit 96bb86f:

- `make start` built the image and served the page. Run again after a source edit, it replaced the running version.
- `make restart` applied an edited .env, `make logs` followed the log, and `make stop` removed the container.

Both trials' containers, networks and images are removed. This review did not publish port 80, open a browser, restart Docker or the computer, or call a real Immich.

### Open Questions

- The table under How The Server Knows It Is In A Container, in 2-design.md, lost its column alignment when a heading grew. This session may not edit the design, so it is left. It renders correctly.

### Pre-existing

None found.
