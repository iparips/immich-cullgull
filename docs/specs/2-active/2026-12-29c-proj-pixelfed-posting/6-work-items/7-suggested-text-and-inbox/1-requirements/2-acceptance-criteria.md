---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: Suggested Text and the Inbox

## Setup

- An Immich album holding at least four photos in no group, taken at a known place with a camera, one of them cropped in Immich
- One of them has a description in Immich naming something the picture does not show, such as the name of a boat
- MISTRAL_API_KEY in .env, and "Suggest text for new groups with Mistral" ticked in Settings
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### The suggested text is worth correcting

```gherkin
Given those four photos
When  the user groups them under Ungrouped, waits, and opens the group from the Inbox
Then  the caption ends in a line of hashtags, and every photo has alt text that fits it
And   the boat's name is in the caption or in that photo's alt text
And   no other place, name or date is
```

### Trending tags that fit

```gherkin
Given a group with suggested text, and the trending tags that the Pixelfed server shows under Discover
When  the user compares the last line of its caption with them
Then  trending tags that fit the photos are in it, and none that does not fit
```

Discover can differ from what Cullgull read, since the server keeps its list for 12 hours.

### Typing wins over Mistral

```gherkin
Given a group with suggested text
When  the user presses "Suggest another", and types a new caption before the answer comes
Then  the typed caption stays, and the alt text they never changed is new
```

### A restart while Mistral writes

```gherkin
Given a group whose text Mistral is writing
When  the user runs `make restart` and opens the Inbox
Then  the group says that Cullgull stopped, and "Try again" on its page gets the text
```

### Nothing is sent with the tick off

```gherkin
Given the tick in Settings taken off
When  the user groups two photos and opens the group
Then  its boxes stay empty, and Mistral's console shows no new request
```
