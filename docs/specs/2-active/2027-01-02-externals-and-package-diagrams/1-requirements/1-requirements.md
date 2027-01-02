---
created: 2027-01-02
updated: 2027-01-02
---

# Say What Each Class Reaches Outside, And Draw Each Package

## Motivation

Cullgull changes a real photo library, a database and files on disk. To learn which of them a class can change, a reader has to follow its calls down through several packages. A package's index lists what others may use, and not how its classes fit together.

The user's code guidelines now ask for both, and the user asked for the code here to follow them. The request, in their words:

- "each index in packages to include an ascii diagram of key classes and how they relate to one another"
- "each class that reads / writes to external - or whose downstream dependencies do that" to "include one sentence description of its job" and "list what externals it operates on"

The guidelines add that the list says whether each external is read or written, and that an arrow points to what is used.

## In Scope

### A header on each class that reaches an external

- An external is anything outside the process that the code reads or writes.
- It covers every class in src that reaches one, itself or through any class below it. That includes a class that builds such classes, one that calls them through a function it was given, and one that only hands requests on to them.
- ConcurrencyLimiter and Poller (Shared) are left out. They run any function they are given, and do not know what it reaches.
- The header opens with one sentence on the class's job. What an existing header says beyond that stays, where it is true.
- Below it comes the list: each external, and whether the class reads it, writes it or both. To write is to change something there.

```text
/**
 * Adds photos to an album, and remembers it as the last one added to.
 *
 * Externals:
 * - Immich API: writes
 * - State folder: reads, writes
 */
```

Every header uses these names, in this order:

| Name                     | What it is                                                                 |
|--------------------------|----------------------------------------------------------------------------|
| Immich API               | The user's Immich server                                                   |
| Mistral API              | Mistral's chat service. Asking it a question is a read                     |
| Pixelfed API             | The Pixelfed server of the account                                         |
| Posting database         | state/posting/posting.sqlite                                               |
| Key file                 | secrets/posting.key                                                        |
| State folder             | The lists of photos and albums kept as text files in state                 |
| Prepared pictures folder | state/posting/prepared                                                     |
| Built page files         | The built pages in dist                                                    |
| Cullgull's server        | The page's own server, as a page reaches it                                |
| Browser localStorage     | What a page keeps in the browser                                           |

### A diagram in each package's index

- Each index.ts in src opens with a comment holding an ASCII diagram of the package's key classes. Where the work is done by components or hooks, as in the photo grid, it draws those.
- It draws the entries and the classes that do the work. It leaves out models, small helpers and tests.
- An arrow points from the class that uses to the one it uses. Square brackets mark an external.
- A class of another package is drawn only where a key class uses it, with its package before its name, as secrets.TokenCipher. One on the shared side has that too, as shared/immich.AlbumReader, since both sides have packages of the same name.
- Each path through a class of another package ends at the externals that class reaches.

```text
AccountConnector
  +--> SignInRepository
  +--> AppRepository, AccountRepository
  +--> pixelfed.AppRegistrar, pixelfed.SignInClient --> [Pixelfed API]
  +--> pixelfed.AccountReader, pixelfed.LimitsReader --> [Pixelfed API]
AccountStatusReader --> AccountRepository, SignInRepository
LimitsRefresher
  +--> AccountRepository
  +--> pixelfed.LimitsReader --> [Pixelfed API]
AppRepository, AccountRepository
  +--> [Posting database]
  +--> secrets.TokenCipher --> [Key file]
```

### AGENTS.md

One line, per [D1](2-decisions.md), says what the headers and diagrams hold, what the arrows and brackets mean, and that a change to the code updates them.

### What stays as it is

- No code changes: with comments taken out, every file in src is the same as before.
- Each header and diagram is checked against the calls the code makes, not written from the names.

## Out of Scope

- React components and hooks get no header, even where they reach Cullgull's server. The guideline asks for one on classes.

## References

### Task

- src/posting/wiring/post-services-factory.ts and src/culling/wiring/culling-services-factory.ts - open first: how the classes are joined, which the calls alone do not show
- src/culling/server/routes/api-routes.ts and src/posting/server/routes/posting-routes.ts - open for the calls made through a function, which a search for a method's name misses
- src/culling/compare/full-size-loader.ts - open for a class that reaches the server through a function it is given
- AGENTS.md - open for the packages, and for where the new line goes
