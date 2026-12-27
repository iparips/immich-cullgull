---
created: 2026-12-27
updated: 2026-12-27
---

# Server Rule Tests

## ServerConfig

### buildFromEnv

Test file: src/server/tests/server-config.test.ts

```text
address and key present -> ServerConfig, else throw
FULL_SIZE_MEMORY_GB -> pixel budget at 4 bytes a pixel; unset or blank -> 1.6; not a positive number -> throw
```

```text
both settings present
  returns them
either setting missing or blank
  throws, naming it and pointing at .env.example
no memory limit set, or left blank
  gives a budget of 400 megapixels
a memory limit in gigabytes
  gives the pixels it holds
a memory limit that is zero, negative or not a number
  throws, naming it and what it takes
```

## RequestGuard

### findRefusalReason

Test file: src/server/tests/request-guard.test.ts

```text
Host not localhost:port or 127.0.0.1:port -> reason
not a GET, and Origin not http:// + Host -> reason
else null
```

```text
Host is another name, as after a DNS trick
  refuses
GET with the right Host
  allows it, with or without an Origin
a change from the page's own Origin
  allows it
a change from another Origin
  refuses
a change with no Origin
  refuses
```

## LookedAtRepository

### readAll

Test file: src/server/tests/looked-at-repository.test.ts

```text
read the file, one ID per line; missing file -> empty set
```

```text
no file yet
  returns an empty set
file with a repeated ID and a blank last line
  returns each ID once
```

### add

Test file: src/server/tests/looked-at-repository.test.ts

```text
create the folder if missing; append the IDs
```

```text
first use
  creates the folder and file
file already has IDs
  keeps them and adds the new ones
no IDs given
  writes nothing
```

## StaticFiles

### read

Test file: src/server/tests/static-files.test.ts

```text
"/" -> index.html; resolve inside the folder; missing -> null
```

```text
root path
  returns index.html
a built script
  returns it with a JavaScript content type
no such file
  returns null
a path climbing out of the folder
  returns null
```
