---
created: 2027-01-02
updated: 2027-01-02
---

# Acceptance Criteria

Whether a comment helps is a judgement, so a person reads a few. No test can tell.

## Setup

- The branch externals-and-package-diagrams checked out, and opened in an editor

### A header answers what a class can change

```gherkin
Given the class GroupChanger (Posting) in src/posting/groups, which the reader has not opened before
When  they read its header alone
Then  they can say that it changes photos in Immich and rows in the posting database
```

### A diagram shows where to start

```gherkin
Given the folder src/culling/server
When  the reader opens its index.ts, and looks for what saves a crop
Then  the diagram leads them from PageServer to CropService (Culling) and the classes below it
```

### A diagram is readable where it is long

```gherkin
Given the index of src/culling/server, which has the most classes
When  the reader looks at its diagram without scrolling sideways
Then  they can follow each arrow
```
