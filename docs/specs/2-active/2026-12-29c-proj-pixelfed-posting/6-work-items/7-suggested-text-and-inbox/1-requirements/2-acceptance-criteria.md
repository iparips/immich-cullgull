---
created: 2026-12-31
updated: 2027-01-02
---

# Acceptance Criteria: Suggested Text and the Inbox

## Setup

- An Immich album holding at least six photos in no group, taken at a known place with a camera
- One of them has a description in Immich that says something the picture does not show, such as that the boat is a ferry out of service
- MISTRAL_API_KEY in .env, and "Suggest text for new groups with Mistral" ticked in Settings
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### The suggested text is worth correcting

```gherkin
Given four of those photos, the described one among them
When  the user groups them under Ungrouped, waits, and opens the group from the Inbox
Then  the caption ends in a line of hashtags, and every photo has alt text that fits it
And   the caption or that photo's alt text uses what the description says
And   no place, name or date is in the text but those of the title and the description
```

### Trending tags that fit

```gherkin
Given a group with suggested text, and the trending tags that Cullgull's log lists for it
When  the user compares the last line of its caption with them
Then  trending tags that fit the photos are in it, and none that does not fit
```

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
When  the user groups the two photos left and opens the group
Then  its boxes stay empty, and Mistral's console shows no new request
```
