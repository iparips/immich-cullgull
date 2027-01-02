---
created: 2027-01-02
updated: 2027-01-02
---

# Handoff To Review

2027-01-02. The build started from 1eeabc1, and every step of `bun run build` passed on each of its three commits. On the last two, the steps that need nothing from each other ran side by side, with prettier checking the format instead of rewriting it.

- No departures.

Choices the requirements leave to the builder:

- BatchMover (Culling) has a header, and is in no diagram. It is a small helper that PhotoTrasher, PhotoArchiver and MoveUndoer (Culling) share.
- A diagram can reach an external that the header above it leaves out. MoveUndoer (Culling) uses PhotoArchiver, which uses MarkRepository, which reaches the state folder. No method that MoveUndoer calls does. The header says what the class itself causes.

How the comments were checked:

- A script followed the calls of each method down to the externals, and its result gave each header's list. Calls made through a function that a class is given were followed by hand: the routes, FullSizeLoader, BatchMover and RedrawWaiter (Culling), and AlbumImporter and SqlTransaction (Posting).
- A second script checked that each arrow in a diagram is a use in the code, and that each external a header lists can be reached in the diagram. The arrows from PostingRoutes (Posting) to its routes were checked by hand, since the wiring joins them.
- With comments taken out, each changed file in src is the same as at the base.

No findings cleared.
