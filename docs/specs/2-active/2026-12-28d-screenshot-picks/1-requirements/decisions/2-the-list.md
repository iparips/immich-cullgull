---
created: 2026-12-28
updated: 2026-12-28
---

# What The List Holds

## D1: Which web links may a weekly pick carry? [resolved 2026-12-28]

### Decision

Option 1. The user: leave the address out if it is not full. What matters is the main thing the screenshot refers to, and a summary of it.

### Problem

A screenshot of search results often shows only part of an address, or none. A model asked for a link can make up one that looks right and leads nowhere.

Scenario: a screenshot shows a search result for a book, with its title and author but no full address. The user pastes the list into Obsidian and clicks the link a month later.

### Option 1: Only Links Readable In The Screenshot

The book gets no link. A screenshot that shows a full address gets that one.

Pros
- Every link was on screen when the user took the screenshot.

Cons
- Most picks have no link, so the user searches again.

### Option 2: A Search Link When None Is Readable

The page itself builds a web search link from the pick's title, such as a search for the book and its author. A readable address is still used as it is.

Pros
- Every pick can be followed up with one click.

Cons
- The list is longer and harder to read as raw markdown.

### Option 3: Let The Model Suggest Links

The book gets the address the model thinks is right.

Pros
- When right, it leads straight to the thing.

Cons
- Some links will be wrong, and nothing shows which.

### Recommendation

Option 1: it is never wrong, and it keeps the list short.

## D2: Can the user edit the list on the page before copying it? [resolved 2026-12-28]

### Decision

Option 1, since 2026-12-28 after the build: the user asked to edit the text before copying it. The page does not ask before losing edits, as leaving already loses the whole list.

At first it was option 2. The user: not to start with, since the list gets pasted into Obsidian and can be edited there.

### Problem

The model will sometimes misread a name or list something unwanted. The button copies the list and archives the screenshots in one press.

Scenario: the list has eight picks, and one has a misspelt title.

### Option 1: Edit On The Page

The list is a text box. The user fixes the title beside its screenshot, then presses the button.

Pros
- The fix happens while the screenshot is still in view.

Cons
- The page must ask before losing edits when the user leaves.

### Option 2: Edit In Obsidian

The list is fixed text. The user presses the button, pastes, and fixes the title there.

Pros
- Less to build.

Cons
- The screenshot is archived by then, so checking it means finding it in Immich.

### Recommendation

Option 1: a text box costs little, and the screenshots are there to check against.
