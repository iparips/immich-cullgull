---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: The Queue and Its Schedule

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An album with nine groups that have captions and were never published. A group makes one post ever, so each check takes new ones
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Publishing on schedule

```gherkin
Given two approved groups, a posting time a few minutes away, and a zone in Settings that is not the browser's
When  the user swaps their order, closes the page and waits
Then  only the group now first is on Pixelfed, and in the History
And   the other shows the next posting time, with that zone and its hours from UTC
```

### Catching up after Cullgull was stopped

```gherkin
Given two approved groups, and Cullgull stopped before a posting time
When  the user starts it again after that time
Then  one group goes out at once, and the other waits for the next posting time
And   the Queue says that the first went out late
```

### Catching up after the computer slept

```gherkin
Given two approved groups, and a posting time ten minutes away
When  the user puts the computer to sleep, and wakes it after that time
Then  one group goes out within a minute or two, and the other waits for the next posting time
```

If nothing goes out, compare `docker exec cullgull date` with the computer's clock, per the [assumptions](3-decisions.md#assumptions).

### Immich out of reach

```gherkin
Given an approved group, and Immich stopped before a posting time
When  that time passes, and the user starts Immich again once the Queue says that it tries again
Then  the group goes out at the time the Queue gave
```

### Reviewing many in a row

```gherkin
Given three groups with captions, none of them approved
When  the user approves each from its page, without going back to Groups
Then  the three are in the Queue, in the order they were approved
And   it was clear at each step which group had just been approved, and when it goes out
```
