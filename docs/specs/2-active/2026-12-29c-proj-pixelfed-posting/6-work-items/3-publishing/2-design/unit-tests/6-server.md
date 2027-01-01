---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests: Server

## PublishRoutes.routes and PublishRequestReader.read

Test file: src/posting/server/routes/tests/publish-routes.test.ts

```text
POST publish
  hands over what was confirmed, and answers 202 with the view before the attempt ends
  throws BadRequest when a photo has no key, the caption is not text, or the account is missing
POST check
  returns the view after the look
```

## PostRoutes.routes

Test file: src/posting/server/routes/tests/post-routes.test.ts

```text
PUT caption, alt text or order of a locked post: throws PostingRefusal, and saves nothing
```

## PhotoRoutes.routes

Test file: src/posting/server/routes/tests/photo-routes.test.ts

```text
key of a published post's picture: returns the file, named after its group and position
key of one whose file is gone: answers 404, saying it is no longer kept
key that neither knows: answers 404, and reads no file
```

## PublishingFactory.build, PostServicesFactory.build and PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts. The existing cases read server from what it returns.

```text
database holds a publishing post, and another account than it went to
  shows it as unknown once UnknownPostChecker.recover has run
POST publish of a group that is not there
  answers 409
```
