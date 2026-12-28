---
created: 2026-12-28
updated: 2026-12-28
---

# The Server And The Mistral Client

## MistralRequestSender.askForJson

```text
post the question
  [y] an image, or a text
  [y] 429, 500, 502, 503 or 504, with a wait left -> wait, post again
  [y] the third such answer -> MistralError
  [y] aborted during a wait -> throws at once, and clears the timer
  [y] 401, a message, or a detail alone -> MistralError with its own wording
  [y] no answer -> MistralError with a null status, or the abort itself
  [y] a body that is not JSON -> null
```

- mistral-request-sender.test.ts: one case or more for each line. The review added the check on the timer

Gaps: none.

## MistralAnswer.readJson

```text
[y] cut short, no choices, no content, or not JSON -> null
[y] a text, or the text parts of a list -> its JSON
```

- mistral-answer.test.ts: five cases for null, and one for each kind of content

Gaps: none.

## ScreenshotReader.read And ScreenshotAnswer.check

```text
read the preview, and send it as a data URL
  [y] a field missing or not a string, another kind, or no text -> unusable
  [y] nothing, or a pick with no name -> nothing-found
  [y] a pick or a quote, with null for an empty source or author
```

- screenshot-reader.test.ts: sends the preview, edited or not, and returns the outcome under its ID
- screenshot-answer.test.ts: one case for each outcome and each fault

Gaps: none.

## WebAddress.findFull

```text
[y] empty, or a sign of a cut -> null
[y] no scheme -> https:// goes before it
[y] another scheme, no dot in the host, a host ending in a dot, or an email address -> null
```

- web-address.test.ts: a case for each. The review added the last two

Gaps: none.

## WeeklyPicksReader.read

```text
[y] four at once, and the next when one is done
[y] one fails -> abort the rest, start no more, throw its error
[y] the caller aborts -> abort those under way
[y] the caller aborts while repeats are merged -> that request stops
[y] each outcome -> one of the four lists, in the order sent
```

- weekly-picks-reader.test.ts: one case for each line. The review added the fourth

Gaps: none.

## PickMerger.mergeRepeats And MergeAnswer.check

```text
[y] fewer than two picks -> nothing asked
[y] an answer that breaks a rule -> unchanged, not merged
[y] a repeat -> stands at its first pick, with the first source and address
[y] a pick left out -> stays
```

- pick-merger.test.ts: one case for each line
- merge-answer.test.ts: twelve faults, a sound answer and an empty one

Gaps: none.

## WeeklyPicksRoutes, AlbumRoutes, ServerConfig And PageServer

```text
[y] no reader -> 400, and hasMistralKey is false
[y] no list, a bad ID or a null screenshot -> 400
[y] a blank key -> null settings, and a blank model -> the default
[y] all sound -> info, else a warning, else nothing for an error
[y] MistralError -> 502, logged
```

- weekly-picks-routes.test.ts, api-routes.test.ts, server-config.test.ts and page-server.test.ts: one case or more for each line

Gaps: none.
