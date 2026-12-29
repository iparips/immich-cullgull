---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Pixelfed Client

All test files are in src/posting/pixelfed/tests. TokenForm.build (Posting, new) is covered through AppRegistrar.findRefusal and SignInClient.exchangeCode (Posting, new).

## PixelfedRequestSender

### sendJson

Test file: pixelfed-request-sender.test.ts, with a mock fetchFn.

```text
fetch with redirect manual, a time limit and Accept: application/json
no answer: PixelfedError with null status
3xx: PixelfedError naming the other host
not 2xx: PixelfedError with status, code and message
2xx: its JSON, or null
```

```text
call with a token and a body
  sends both, with the extra headers
call without a token
  sends no authorisation header
call with a form
  leaves the content type to fetch
server does not answer in time
  throws with a null status
server redirects
  throws naming the host it points to
server refuses
  with error and error_description: carries the code, and the description as the message
  with a sentence in error: carries it as the message, with no code
  with a message field: carries it
  with words over 200 characters: cuts them
  with a page of HTML: carries no server message
2xx answer that is not JSON
  returns null
```

## ServerAddress

### parse

Test file: server-address.test.ts, as one table.

```text
pixelfed.example, https://Pixelfed.example/ and " pixelfed.example "
  give https://pixelfed.example
pixelfed.example:8443
  keeps the port
http://pixelfed.example, https://user@pixelfed.example, https://pixelfed.example/i/web, pixelfed and an empty text
  give null
```

## LimitsReader

### readLimits

Test file: limits-reader.test.ts

```text
both answers complete
  returns the four limits
a limit absent, zero or not a number
  throws PixelfedError
```

## AppRegistrar

### register and findRefusal

Test file: app-registrar.test.ts

```text
register
  sends the name, the callback address and the scopes, and returns the app
  throws PixelfedError when the answer has no client ID or secret
findRefusal
  returns the error when the server answers invalid_client
  sends the test form with the code cullgull-check
  returns null when it refuses only the code
  throws when the server does not answer
```

## SignInClient and AccountReader

### SignInClient.buildAuthorizeUrl and exchangeCode

Test file: sign-in-client.test.ts

```text
buildAuthorizeUrl
  names the app, the callback, both scopes and the state
exchangeCode
  sends the same form with the real code
  returns the token, expiring expires_in seconds from now
  throws PixelfedError when the token or expires_in is absent
```

### AccountReader.readProfile

Test file: account-reader.test.ts

```text
answer has an ID and a username
  returns them
answer has neither
  throws PixelfedError
```
