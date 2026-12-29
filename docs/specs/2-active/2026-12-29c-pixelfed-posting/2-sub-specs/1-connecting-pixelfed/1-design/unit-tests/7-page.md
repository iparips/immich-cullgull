---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Page

## PostsApi, useConnection, ConnectionPanel and App

Test files: src/posting/page-api/tests/posts-api.test.ts, src/posting/page/hooks/tests/use-connection.test.ts and src/posting/page/views/tests/app.test.tsx

```text
PostsApi
  readConnection reads /api/connection
  startSignIn posts the server
useConnection
  calls onApprove once the sign-in has started
  shows the server's message, and stops connecting, when the sign-in cannot start
App
  no account: shows the address box, and connects to what was typed
  each other account state: shows its line and its button
  a failed sign-in: shows why
  "Connect again": starts a sign-in on the stored server
  "Connect another account": opens the address box
```
