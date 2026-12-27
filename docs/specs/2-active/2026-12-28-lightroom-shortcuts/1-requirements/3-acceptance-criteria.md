---
created: 2026-12-28
updated: 2026-12-28
---

# Acceptance Criteria

## Setup

- The page running against a real Immich
- A test album of about 60 spare photos, none picked, culled or favourite

### Culling many photos reaches Immich

```gherkin
Given 50 photos selected in the album grid
When  the user presses X and waits for the saving to finish
Then  the tag "to-be-deleted" in Immich holds those 50 photos
```

### Culling many photos feels immediate

```gherkin
Given 50 photos selected in the album grid
When  the user presses X
Then  all 50 look culled without a noticeable wait
```

### Un-culling many photos reaches Immich

```gherkin
Given 50 culled photos, still selected in the album grid
When  the user presses U and waits for the saving to finish
Then  the tag "to-be-deleted" in Immich holds none of them
```
