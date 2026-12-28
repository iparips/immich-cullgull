---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of The Routes, The Log And The Requests

All in the node environment.

## Table of Contents

1. [CropRoutes](#croproutes)
2. [CropBodies](#cropbodies)
3. [PageServer.handle](#pageserverhandle)
4. [AnswerLogger.log](#answerloggerlog)
5. [MarkRepositoryFactory.build And CropServiceFactory.build](#markrepositoryfactorybuild-and-cropservicefactorybuild)
6. [PageApi](#pageapi)
7. [Poller.poll](#pollerpoll)

## CropRoutes

Test file: src/server/routes/tests/crop-routes.test.ts (new)

```text
GET /api/crops/ID, POST /api/crops/ID and POST /api/crops/ID/undo, once the body is checked
```

```text
answers each with what the service returns
answers 400, and calls nothing, for
  an ID in the path that is not one
  a body that CropBodies refuses
```

## CropBodies

Test file: src/server/routes/tests/crop-bodies.test.ts (new)

### checkRequest and checkUndo

```text
checkRequest: every number finite, both sides above 0, the tilt within 45, the mark known
checkUndo: the kind known, every ID checked, and each edit cut down to the fields it may have
```

```text
returns a request that is right
throws a BadRequest for a side of 0, a text for a number, a tilt above 45, and an unknown mark
throws one for an unknown kind or edit, and an ID that is not one
leaves out a field that an edit does not have
```

## PageServer.handle

Test file: src/server/tests/page-server-crops.test.ts (new)

```text
answers 409 with the reason, and logs a warning, for a CropRefusal
```

## AnswerLogger.log

Test file: the same.

```text
logs a crop with both IDs
logs a half saved crop as an error, with its cause, and one not redrawn yet as a warning
logs an undone crop, and one with something left as a warning
logs nothing for reading how a crop starts
```

## MarkRepositoryFactory.build And CropServiceFactory.build

Test file: src/wiring/tests/crop-service-factory.test.ts (new), as for the weekly picks. The first is only moved, and src/main.ts is not tested.

```text
builds a service that reads a photo through the sender given
```

## PageApi

Test file: src/page-api/tests/page-api.test.ts

```text
readCropStart, saveCrop and undoCrop send their request, and return the answer
getWholePreviewUrl has no edited in it
getImageUrl
  has the version of an edited photo
  has neither for an unedited one
```

## Poller.poll

Test file: src/concurrency/tests/poller.test.ts (new)

```text
read, and return the value if it is done or the time is up, else wait 500 ms and read again
```

```text
done at the first read
  returns it without waiting
done at the third
  returns it after a second
never done
  returns the last value once the time is up
a read fails
  throws its error
```
