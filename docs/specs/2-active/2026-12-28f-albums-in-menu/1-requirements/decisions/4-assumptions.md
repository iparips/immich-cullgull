---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- In a card's list, each name takes one line, and a name too long for it ends in an ellipsis. Wrapping them would leave room for fewer albums. If the user wants them wrapped, only the card's style changes.
- A card's list runs from Z to A, but for the name beside "Also in:". That is the first one in this order that fits there. If the order must hold throughout, only a first name that is short goes on that line.
- When a card's list is cut off, its last line says how many albums are missing, such as "and 5 more". If the user wants it simply cut, that line goes.
- "Also in" on a card still leaves out the open album, since every photo in the grid is in it.
- In the menu, the open album comes first among the ticked ones, and the rest run from Z to A, as the albums to add to do. If not, only the sort changes.
- The search bar narrows only the albums to add to. If it should narrow the ticked ones as well, the same filter covers both.
- The last album added to stays at the top of those to add to, unless it holds all the photos already. Then the album that Immich updated last takes its place, as it does today when the last one is open.
- Immich v4.0.1 lets an album's owner take out any photo. An editor of a shared album can take out only photos they may share, and the page reports the rest as refused. This was read in its source, not tried on a running server. If it differs, only the messages change.
- Weekly picks merges before this is built. If it does not, whichever merges second has more conflicts to resolve.
