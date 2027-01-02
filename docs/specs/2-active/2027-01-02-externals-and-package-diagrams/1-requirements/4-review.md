---
created: 2027-01-02
updated: 2027-01-02
---

# Requirements Review

2027-01-02. The reviewer's verdict was not ready, with 8 findings. All are fixed, so the requirements are ready.

### Req-1: Two general helpers fell under the header rule [fixed]

ConcurrencyLimiter and Poller (Shared) call whatever they are given, so their externals cannot be listed.

Fixed: both are left out by name.

### Req-2: A false reason for leaving out the browser's history [fixed]

It said that nothing is kept there. BrowserHistory (Culling) keeps the IDs of the photos being compared with each step.

Fixed: the assumption gives the real reason.

### Req-3: The sample diagram did not match the code [fixed]

AccountConnector (Posting) also uses AccountReader and LimitsReader (Posting), and TokenCipher (Posting) did not lead to the key file.

Fixed: the sample is the whole package, and a rule says where each path ends.

### Req-4: A package's name alone is ambiguous [fixed]

Both src/posting and src/shared have an immich package, and GroupReader (Posting) uses both.

Fixed: one on the shared side is written as shared/immich.AlbumReader.

### Req-5: The line in AGENTS.md was not asked for [fixed]

The reviewer set it aside for the user.

Fixed: it is now D1, taken by default, and the user is told. Taking it out later costs one line.

### Req-6: The request was not quoted [fixed]

Fixed: Motivation quotes it, and says what the guidelines add.

### Req-7: Publishing was described as being built [fixed]

Its branch has no change under src yet.

Fixed: it says that Publishing will be built.

### Req-8: Three classes were named without their system [fixed]

Fixed.
