---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich, with an API key that has every permission the README lists
- A Mistral API key in .env
- Test screenshots in Immich: a Google search for a book, a section of a Guardian article about a film, and a page about a workshop that names its facilitator
- A screenshot of a quote that names who said it
- A photo of a product with its name on it, and one of a product with no name in sight
- One blurred screenshot with no readable text
- A screenshot of a whole computer screen, with an article in small text

### The list names what each screenshot is about

```gherkin
Given the book, film and workshop screenshots selected in the grid
When  the user sends them to be read
Then  the list names the book, the film, and the workshop with its facilitator, each with short points that match its screenshot
```

### A quote is copied word for word

```gherkin
Given the screenshot of a quote
When  the user sends it to be read
Then  the list has it on a line of its own, with the same words as the screenshot and who said them
```

### A product is named only from what shows

```gherkin
Given the two photos of products
When  the user sends them to be read
Then  the first is listed by the name on it
And   the second by a plain description, with no brand
```

### Small text is read

```gherkin
Given the screenshot of a whole computer screen
When  the user sends it to be read
Then  the list names what the article is about, with no name misspelt
```

A failure here means that Immich's preview, or the model's own size limit, loses too much detail.

### One screenshot can be checked against its line

```gherkin
Given a list on the weekly picks screen
When  the user clicks the book screenshot
Then  it fills the right side, its text can be read, and the book's line is marked in the list
And   a click on it brings back all the screenshots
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
When  the user presses the button that copies and deletes, then pastes into a note in Obsidian
Then  the note shows each pick as a name over its bullets, and each quote on one line, with nothing to tidy up
```

### Everything left on the screen goes to the trash, but for the picked

```gherkin
Given the book screenshot, the blurred one, a picked one and the film one, sent together
And   the film one excluded
When  the user presses the button that copies and deletes
Then  Immich's trash holds the book screenshot and the blurred one
And   the picked one and the film one are still in the grid
```

### Two screenshots of one thing give one pick

```gherkin
Given two different screenshots about the same book, and one about a film of that book
When  the user sends the three to be read
Then  the list has one line for the book
And   one line for the film
```
