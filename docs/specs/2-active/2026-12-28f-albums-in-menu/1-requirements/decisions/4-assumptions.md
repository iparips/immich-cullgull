---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- In a card's list, each name takes one line, and a name too long for it ends in an ellipsis. If the user wants them wrapped, only the card's style changes.
- A card's list runs from Z to A, but for the name beside "Also in:", which is the first in this order that fits there. If the order must hold throughout, only a first name that is short goes on that line.
- When a card's list is cut off, its last line says how many albums are missing, such as "and 5 more". If the user wants it simply cut, that line goes.
- A card with several rows of labels, such as Pick and a star, can have room for one line alone. It then says "In 8 other albums". So does a card with room for two lines when no name fits beside "Also in:" and the list does not fit, since those lines would name no album. If a name is wanted there, only that line changes.
- "Also in" on a card still leaves out the open album, since every photo in the grid is in it.
- In the menu, the open album comes first among the ticked ones, and the rest run from Z to A, as the albums to add to do. If not, only the sort changes.
- The search bar narrows only the albums to add to. If it should narrow the ticked ones as well, the same filter covers both.
- The last album added to stays at the top of those to add to, unless it holds all the photos already. Then the album that Immich updated last takes its place, as it does today when the last one is open.
- In Immich v4.0.1, an album's owner and its editors can take out any photo in it. This was read in its source, not tried on a running server. If it differs, the page reports the refusals.
- An unticked album keeps its place in the menu, unticked, until the menu closes, and is among those to add to when it next opens. If it should move at once, only the list's drawing changes.
- Ticking an album again takes its removal off the undo button, since nothing is left to take back. If the removal should stay there, undoing it would change nothing.
