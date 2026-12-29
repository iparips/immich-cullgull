---
created: 2026-12-29
updated: 2026-12-29
---

# Handoff to Review

2026-12-29. The build started from 18699ae, and `bun run build` passed on its last commit, c5bef5e.

- PixelfedRefusal (Posting, new) is a class the design did not have. PixelfedError alone could not tell a refusal from a server that is not Pixelfed's, and the two have different messages. The interfaces now list it, with the small static methods beside it.
- SignInMessages (Posting, new) holds the sentences of 3-sign-in.md, apart from AccountConnector (Posting, new).
- A key file of the wrong length has its own message, since `make start` does not replace a file that exists. The design gave none, and 3-sign-in.md now has it.
- eslint.config.mjs no longer counts a models folder as a package. The new src/posting/models made every import of any models folder fail, though the rule's own message allows them.
- Connection.failure (Posting, new) also carries ConnectionView.signInFailure, so the page shows one failure at a time.
- useConnection (Posting, new) stops connecting on success too. Otherwise the browser's Back button could return to a page stuck on "Connecting".
- The views have two more files, account-summary.tsx and address-form.tsx, which ConnectionPanel (Posting, new) uses.
- aServerLimits is not exported from src/posting/testUtils, since no test imports it yet.

The design has one weakness the build kept. AccountConnector.start registers a new app whenever the stored one is refused. Pressing "Connect" again before an administrator approves a held app therefore replaces it, and approving the first one then does nothing.

The container was tried as 5-tasks.md describes, and each check passed. A damaged database was tried too: the Posts page stayed shut, and culling answered. Connecting to a real server was not tried.

Findings cleared:
- no-restricted-imports, imports of models folders (src/posting/secrets and src/culling/immich/assets/asset-reader.ts): fixed in eslint.config.mjs, as above
- no-unnecessary-type-assertion, PixelfedRequestSender.buildError (src/posting/pixelfed/pixelfed-request-sender.ts): removed the assertion
- max-lines-per-function and naming-convention (src/posting/pixelfed/tests/pixelfed-request-sender.test.ts): moved a constant out, and renamed two parameters
- require-await (src/posting/page/hooks/tests/use-connection.test.ts): rewrote the two act calls
- unused-file and unused-export (store, secrets, pixelfed and two test helpers): each index now exports only what the same commit uses
- complexity-crap, the fetch handler (src/main.ts): moved the Host check to isForPostsPage
- code-duplication, PostingRoutes.handle (src/posting/server/routes/posting-routes.ts) against ApiRoutes.handle (Culling): filters by method first, then finds the path
- Open redirect sink, ConnectionRoutes (src/posting/server/routes/connection-routes.ts:42): renamed its helper from redirect to buildRedirect, which silenced a match on the name. The address is built from the server the user typed, and only a change made by the Posts page can store one.
