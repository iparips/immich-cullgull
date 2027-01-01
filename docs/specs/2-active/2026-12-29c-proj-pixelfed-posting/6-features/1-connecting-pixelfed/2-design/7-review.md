---
created: 2026-12-29
updated: 2026-12-29
---

# Design Review Notes

## Design Review

2026-12-29. Verdict: not ready, with 14 findings. All are fixed, so the stage is now ready.

### Des-1: The server's words were read from a field it does not send [fixed]

OAuth2 Server answers with error_description, and Pixelfed puts a sentence in error when it refuses a registration. The design read only message.

Fixed: PixelfedError takes the three fields in order, with a test for each.

### Des-2: PixelfedAccount broke the lint rule on parameters [fixed]

Its constructor took five, and ESLint allows four.

Fixed: it is an interface.

### Des-3: Leaving for the sign-in address failed fallow security [fixed]

A stub showed "Open redirect sink" for any address not written in the code.

Fixed: the page goes to /api/sign-in/approval, and the server redirects from there. A trial showed fallow accepts both.

### Des-4: A held app had two status codes [fixed]

The sequence said 502, and PostingRefusal gives 409.

Fixed: the sequence says 409.

### Des-5: The default test environment was misnamed [fixed]

It is happy-dom, not jsdom.

Fixed: unit-tests/1-index.md says so.

### Des-6: No helper gave an empty database, and nobody ran the migrations [fixed]

openTestDatabase always migrates, and two cases need an empty one.

Fixed: openEmptyDatabase is added, PostingServerFactory.build runs PostingSchema.migrate, and each statement runs by itself.

### Des-7: The build order left out files that early commits need [fixed]

Commit 5 threw a class that commit 8 added.

Fixed: PostingRefusal and the key file helper come in commit 5, the account helper in 7 and Hosting.buildHost in 8.

### Des-8: Culling styles would have moved to shared [fixed]

Lines 55 to 63 of styles.css colour the cull and favourite buttons.

Fixed: those lines stay in culling.

### Des-9: TokenForm had no signature or test [fixed]

The text only named it.

Fixed: it has a signature, and the plan names the tests that cover it.

### Des-10: Two line ranges ran past the end of their files [fixed]

request-guard.ts has 17 lines and hosting.ts 28.

Fixed: both ranges are corrected.

### Des-11: Pictures and text differed [fixed]

Some labels were only in pictures, and two states were not drawn.

Fixed: the text holds each label, two pictures are added, and the wire model says server is a host.

### Des-12: The logging table named the wrong class [fixed]

ConnectionRoutes logs the connection, not PostingServer.

Fixed: the table names ConnectionRoutes.

### Des-13: README's Contributing section went stale [fixed]

Tests will need Node, and the Posts page a key file.

Fixed: 4-container-and-docs.md has the text.

### Des-14: Three files needed a table of contents [fixed]

Each had six headings or more.

Fixed: two have one, and the third now has five headings.
