---
created: 2026-12-31
updated: 2026-12-31
---

# Acceptance Criteria: Groups and Captions

## Setup

- A Pixelfed account on which test posts can be made and deleted
- An Immich album holding four photos tagged cullgull/2026-12/test-one, taken at a known place with a camera, one of them cropped in Immich
- An Immich key in .env with the four permissions the requirements list
- Cullgull started with `make start`, connected to Pixelfed, and that album chosen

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
Then  it names the camera, but no place, time or serial number
```

The copy on Pixelfed proves less, since the server makes its own.
