---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Reader, The Settings, The Route And The Log

## WeeklyPicksReader

### read

Test file: src/server/weekly-picks/tests/weekly-picks-reader.test.ts, new

```text
outcomes = read each screenshot, four at once
any fails -> abort the rest, throw
sort the IDs by outcome, then merge the picks
```

```text
puts each screenshot in one of the four lists, in the order sent
returns what the merger made of the picks
has four screenshots read at once, and starts the fifth when one is done
a screenshot fails
  throws its error, and aborts those under way
  starts none of those waiting
the caller aborts
  aborts those under way
```

## ServerConfig

### buildFromEnv

Test file: src/server/tests/server-config.test.ts

```text
MISTRAL_API_KEY blank -> null
else MistralSettings(key, MISTRAL_MODEL or the default)
```

```text
gives no Mistral settings when the key is missing or blank
gives the key and the default model when no model is set
gives the model that is set
```

## WeeklyPicksRoutes

### POST /api/weekly-picks

Test file: src/server/routes/tests/weekly-picks-routes.test.ts, new. It goes through ApiRoutes.handle.

```text
no reader        -> 400
no list, bad ID  -> 400
else WeeklyPicksReader.read(screenshots, request.signal)
```

```text
returns what the reader read, given each ID, whether it is edited, and the request's signal
takes isEdited as false when it is not true
answers 400 and reads nothing
  when there is no Mistral API key, naming the setting
  when the body has no list of screenshots
  when an ID is not valid
```

## AlbumRoutes

### readAlbum

Test file: src/server/routes/tests/api-routes.test.ts

```text
hasMistralKey = weeklyPicksReader is not null
```

```text
says there is a Mistral key when there is a reader, joining the present case on an album's answer
says there is none when the reader is null
```

## PageServer

### handle

Test file: src/server/tests/page-server.test.ts

```text
a sound answer from WEEKLY_PICKS_PATH -> log its counts
MistralError -> log it, 502
```

```text
screenshots were read
  logs the counts at info when all were usable and merged
  logs them as a warning when an answer was unusable
  logs a warning that repeats were not merged
  logs no name, summary, quote, source or address
  logs no counts when the answer is an error
Mistral fails
  answers 502 with the message, and logs it with the status
the browser cancels a reading
  is covered by the present case on an aborted image
```

main.ts only wires things together and is left out of coverage. [6-tasks.md](../6-tasks.md) has the check by hand for its time limit.
