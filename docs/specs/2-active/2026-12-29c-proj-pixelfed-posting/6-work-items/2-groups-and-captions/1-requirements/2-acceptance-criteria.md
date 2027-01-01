---
created: 2026-12-31
updated: 2027-01-01
---

# Acceptance Criteria: Groups and Captions

## Setup

- A Pixelfed account. Nothing is posted to it
- An Immich album holding four photos tagged cullgull/2026-12/test-one. They were taken at a known place with a camera, one is cropped in Immich, and one was shot in portrait
- An Immich key in .env with the four permissions the requirements list
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

### A group follows its tag in Immich

```gherkin
Given the group 2026-12/test-one open on the Posts page, with a caption typed
When  the user takes the tag off one photo in Immich, then presses "Refresh"
Then  the group has three photos, and the same caption
```

### The limits are the server's own

```gherkin
Given the group open on the Posts page
When  the user compares its character limit with the one Pixelfed shows when writing a post
Then  the two are the same
```

### The photos look right

```gherkin
Given the group open on the Posts page beside the same photos in Immich
When  the user compares them
Then  the colours, rotation and crop match
```

### The photos give nothing away

```gherkin
Given a picture saved from the Posts page
When  the user opens it in a metadata reader
Then  it names the camera, but no place, time, serial number or person
```

The copy on Pixelfed proves less, since the server makes its own.
