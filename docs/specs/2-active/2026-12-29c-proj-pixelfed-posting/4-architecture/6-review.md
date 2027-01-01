---
created: 2027-01-01
updated: 2027-01-01
---

# Architecture Review Notes

## Project Review

2027-01-01. Verdict: not ready, with 10 findings. Nine are fixed and one is rejected, so the section is ready for the user.

### Proj-14: No file said who keeps the data that features share [fixed]

The format asks for it after the diagrams.

Fixed: [5-shared-data.md](5-shared-data.md) lists each, its owner and the feature that adds it.

### Proj-15: The album had two owners [fixed]

The components diagram gave it to settings, and the design of Groups and captions to groups.

Fixed: groups keeps it, and Settings moves only its control.

### Proj-16: Some requirements had no part responsible for them [fixed]

Posting times, the time zone, Mistral's tick, how times are written, the shared grid, and two sources of the Inbox.

Fixed: each is in the components diagram or the notes under it.

### Proj-17: Eight arrows between components were missing [fixed]

The designs show publishing using accounts and groups, among others. Nothing used images.

Fixed: all are drawn.

### Proj-18: The three diagrams named different systems and stores [fixed]

ntfy and four stores were missing from the components.

Fixed: alerts is drawn, and a table says what reaches each system and store.

### Proj-19: What culling saves in the browser was missing [fixed]

Three files in src/culling/page write to localStorage.

Fixed: Browser Storage is a container, and Culling State names all it holds.

### Proj-20: What Cullgull does to Immich was understated [fixed]

It said only that Cullgull reads photos and writes tags. Culling also edits, archives and trashes them.

Fixed: the systems and components diagrams say so.

### Proj-21: Tailscale was described two ways [fixed]

The text had one container in Docker, and the diagram two.

Fixed: the text says Tailscale comes later, and the Posts page points to it.

### Proj-22: The Pixelfed version was out of date [fixed]

pixelfed.social now reports 0.16.0-beta.2.

Fixed: the facts say so, and that its source could not be read.

### Proj-23: The files are in another order than the format's tree [rejected]

2-pixelfed-facts.md comes before the containers and the components.

Rejected: the format lets every file after the first take the next free number, and the index lists them in reading order.
