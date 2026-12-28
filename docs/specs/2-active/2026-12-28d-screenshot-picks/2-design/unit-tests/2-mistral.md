---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For The Mistral Client

## MistralRequestSender

### askForJson

Test file: src/mistral/tests/mistral-request-sender.test.ts, new

```text
post the question with the key
while the answer is 429, 500, 502, 503 or 504, and a wait is left: wait, post again
no answer      -> the abort itself when aborted, else MistralError(null)
other statuses -> MistralError(status)
else MistralAnswer.readJson(body)
```

```text
an image question
  posts the key, model, instructions, data URL and strict schema, with the signal
a text question
  posts the text as the user's message
Mistral answers with JSON
  returns it
Mistral answers with a body that is not JSON
  returns null
Mistral fails in passing
  asks again after 2 s, for each of the five statuses
  throws the third refusal, after 2 s and 8 s
Mistral refuses
  throws that the key was rejected on 401, without a second request
  throws the status and Mistral's message on another status
  cuts a message longer than 200 characters
  says only "Mistral answered 422." when the answer has a detail field and no message
Mistral cannot be reached
  throws a MistralError with a null status
the request is aborted
  rethrows the abort
  ends a wait between tries, and asks no more
```

## MistralAnswer

### readJson

Test file: src/mistral/tests/mistral-answer.test.ts, new

```text
finish_reason is not stop -> null
content is text, or the text parts of a list joined
JSON of that text, or null
```

```text
returns the JSON of a text answer
returns the JSON of the text parts when the model's thinking comes with them
returns null when the answer was cut short
returns null when the text is not JSON
returns null when the body has no choices
```
