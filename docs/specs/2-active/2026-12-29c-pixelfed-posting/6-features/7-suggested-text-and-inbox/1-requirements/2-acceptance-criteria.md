---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: Suggested Text and the Inbox

## Setup

- An Immich album holding four photos tagged cullgull/2026-12/test-one, taken at a known place with a camera, one of them cropped in Immich
- MISTRAL_API_KEY in .env, and "Suggest text for new groups with Mistral" ticked in Settings
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### Reviewing suggested text

```gherkin
Given the group just made
When  the user opens it from the Inbox, and corrects one alt text
Then  the caption, hashtags and every alt text were there to review
And   "Publish now" is on, and so is "Approve for publication" if the Queue is built
```
