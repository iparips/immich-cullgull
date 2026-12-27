---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich, with an API key that has every permission the README lists
- A Mistral API key in .env
- Test screenshots in Immich: a Google search for a book, a section of a Guardian article about a film, and a page about a workshop that names its facilitator
- One blurred screenshot with no readable text

### The list names what each screenshot is about

```gherkin
Given the book, film and workshop screenshots selected in the grid
When  the user sends them to be read
Then  the list names the book, the film, and the workshop with its facilitator, each with a short summary that matches its screenshot
```

### No address is made up

```gherkin
Given a screenshot that shows only part of a web address
When  the user sends it to be read
Then  its line in the list has no web address
```

### The list pastes cleanly into Obsidian

```gherkin
Given a list on the weekly picks screen
When  the user presses the button that copies and archives, then pastes into a note in Obsidian
Then  the note shows the #picks tag and one bullet per pick, with nothing to tidy up
```

### Read screenshots are archived, and unread ones stay

```gherkin
Given the book screenshot and the blurred one, sent together
When  the user presses the button that copies and archives
Then  Immich's archive holds the book screenshot
And   the blurred one is still in the grid
```

### Undo brings the screenshots back

```gherkin
Given screenshots just archived from the weekly picks screen
When  the user presses the undo button
Then  the screenshots are back in the grid
And   they are back in Immich's timeline
```
