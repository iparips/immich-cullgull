---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: The Queue and Its Schedule

## Setup

- A Pixelfed account on which test posts can be made and deleted
- Two groups ready to approve
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Publishing on schedule

```gherkin
Given two approved groups, a posting time a few minutes away, and a zone in Settings that is not the browser's
When  the user swaps their order, closes the page and waits
Then  only the group now first is on Pixelfed, and in the History
And   the other shows the next posting time, with that zone and its hours from UTC
```

### Catching up after a missed time

```gherkin
Given two approved groups, and Cullgull stopped before a posting time
When  the user starts it again after that time
Then  one group goes out at once, and the other waits for the next posting time
```
