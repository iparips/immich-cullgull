---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions

## D1: Does AGENTS.md get a line on the headers and diagrams? [resolved 2027-01-02]

### Decision

Option 1. Taken by default.

### Problem

The rules for these comments are in the user's own guidelines, outside this repo. Scenario: a contributor makes a class write to the database, and its header still says that it only reads.

### Option 1: Add one line

AGENTS.md says what the comments mean, and that a change to the code updates them. The contributor reads it before starting.

Pros
- The comments stay true in the hands of someone without the guidelines.

Cons
- It is more than the user asked for, by one line.

### Option 2: Leave AGENTS.md alone

The contributor sees the headers, and has to guess the rule.

Pros
- Nothing is added beyond the request.

Cons
- Only a review would catch a header that has become false.

### Recommendation

Option 1: a header that is wrong is worse than none.

## Assumptions

- Log lines are not an external. Nearly every server class would list them, which would bury the rest. If they matter, each header that logs gains a line.
- The address bar, the browser's history and the clipboard are not externals either. They hold where the user is, or what they copied, and no photo, mark or text is kept there. If they count, BrowserHistory (Culling) gains a header.
- Publishing, the next part of posting, is designed, and will be built on a branch of its own. It changes many of the same classes. Git may ask its builder to settle a header by hand when that branch takes in this change. If that proves costly, this one merges after Publishing instead.
