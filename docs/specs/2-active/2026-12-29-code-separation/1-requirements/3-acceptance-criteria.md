---
created: 2026-12-29
updated: 2026-12-29
---

# Acceptance Criteria: Separating the Code

## Setup

- A real Immich server, with a small album of photos that can be deleted
- A Mistral API key in .env
- Groups, a thumbnail size and a straightened photo, all made in the browser with the version before this change

### Saved work survives the change

```gherkin
Given groups and a thumbnail size saved by the version before
When  the user starts the new version and opens the same album
Then  the same groups and thumbnail size show
And   pressing R on the straightened photo starts from its original
```

If the groups are gone, the browser's storage key or the stored shape changed.

### Deleting still works against a real Immich

```gherkin
Given a group open side by side with one photo picked
When  the user presses "Delete the unpicked"
Then  the other photos are in Immich's trash, and the picked one is not
```

### Cropping still works against a real Immich

```gherkin
Given a photo open on its own
When  the user presses R, tilts it, and presses Enter
Then  the straightened photo replaces it in the album
```

### Summaries still work against the real Mistral

```gherkin
Given two screenshots selected in the grid
When  the user presses Shift+S
Then  a summary of both shows
```

### The build refuses a wrong import

```gherkin
Given a file in src/shared edited to import and use a class from src/culling
When  the developer runs bun run build
Then  the build fails, naming that file
```

Repeat with an import from src/culling into src/posting, in a new file there. Undo both edits afterwards.

### The folders make sense to a reader

```gherkin
Given a developer who has read only AGENTS.md
When  they look for the code that trashes photos, and the code that reads an album
Then  they find the first in src/culling and the second in src/shared, without searching
```
