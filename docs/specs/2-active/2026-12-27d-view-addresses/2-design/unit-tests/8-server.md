---
created: 2026-12-27
updated: 2026-12-27
---

# Server Tests

## StaticFiles.read

Test file: src/server/tests/static-files.test.ts

```text
/ or a path under /album/: index.html
otherwise as today
```

```text
the address of a photo in an album
  returns index.html as a page
a path that only starts with the word, such as /albums
  returns null
```
