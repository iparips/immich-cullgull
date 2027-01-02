---
created: 2027-01-02
updated: 2027-01-02
---

# Say what each class reaches outside, and draw each package

## Motivation

Cullgull changes a real photo library, a database and files on disk. A reader had to follow a class's calls through several packages to learn which of them it can change.

## Outline

- Each class that reaches something outside the process lists it in a header, and says whether it reads or writes it.
- Each package's index opens with a diagram of its key classes.
- AGENTS.md asks for both to be updated with the code.
- Only comments change in src.

## Test plan

- `bun run build` passes.
- With comments taken out, every changed file in src is the same as before.
