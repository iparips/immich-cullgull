---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: Settings

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich key with only the six permissions the requirements list

### Setting up

```gherkin
Given a Posts page that was never set up
When  the user saves the Immich key, chooses the album and connects Pixelfed
Then  the Inbox, Ungrouped, Groups, Queue and History open
And   the key is not shown again after a reload
```
