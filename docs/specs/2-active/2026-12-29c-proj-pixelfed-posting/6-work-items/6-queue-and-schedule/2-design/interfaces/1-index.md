---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces

What this work item adds and changes, in build order. Everything here is Posting's.

- [02-settings.md](2-settings.md) - the posting times, and the moments they give
- [3-deliveries-and-publishing.md](3-deliveries-and-publishing.md) - the fault of a failure, the posting time of an attempt, and publishing with nobody at the page
- [04-queue.md](4-queue.md) - the approved groups, the latest turn and the state of the Queue
- [05-queue-services.md](5-queue-services.md) - starting, stopping and checking the Queue, and its place in the view
- [6-schedule.md](6-schedule.md) - approving, and what runs at a posting time
- [7-server.md](7-server.md) - the routes, the wiring, the start and the test utilities
- [8-page.md](8-page.md) - the page's hooks, words and views
- [9-joining.md](9-joining.md) - what joins Suggested text and Inbox

## Headers And Diagrams

Per [AGENTS.md](../../../../../../../../AGENTS.md), each new class here that reaches outside the process, itself or through another, lists that under Externals in its header. Each new package's index.ts opens with a diagram of its key classes. The headers and diagrams of changed classes and packages follow the code: publishing, posts-view, groups, server and wiring. The stubs leave them out.

## Which Package May Use Which

- settings uses store alone.
- queue uses settings, groups, deliveries, accounts, rules and store.
- posts-view now also uses queue.
- schedule uses queue, settings, groups, accounts, deliveries and publishing.
- groups does not use queue. It knows ImportListener (Posting, new), an interface of its own.
