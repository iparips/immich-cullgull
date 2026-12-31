---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: Connecting Pixelfed

## Setup

- A Pixelfed account on which test posts can be made and deleted
- Cullgull started with `make start`

### Connecting an account

```gherkin
Given no account connected
When  the user enters their server's address and approves access there
Then  the Posts page shows their username, the server and an expiry date
```
