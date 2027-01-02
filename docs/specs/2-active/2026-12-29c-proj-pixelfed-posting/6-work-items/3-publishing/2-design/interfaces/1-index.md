---
created: 2026-12-29
updated: 2027-01-02
---

# Interfaces

What Publishing adds and changes, in build order. Everything here is Posting's.

- [2-pixelfed.md](2-pixelfed.md) - uploading, making the post, and reading what exists
- [3-deliveries.md](3-deliveries.md) - the migration, and the state of each post
- [4-publishing.md](4-publishing.md) - the publisher, and what the user confirmed
- [5-looking.md](5-looking.md) - the look for a lost post, and the log
- [7-views.md](7-views.md) - the wire models, and sorting posts into Groups and the History
- [6-server.md](6-server.md) - the routes and the wiring
- [9-page.md](9-page.md) - the page's hooks, words and views
- [8-with-ungrouped.md](8-with-ungrouped.md) - "Show published", and what a closed group refuses

## Headers And Diagrams

Per [AGENTS.md](../../../../../../../../AGENTS.md), each new class here that reaches outside the process, itself or through another, lists that under Externals in its header. Each new package's index.ts opens with a diagram of its key classes. The headers and diagrams of changed classes and packages follow the code. The stubs leave them out.
