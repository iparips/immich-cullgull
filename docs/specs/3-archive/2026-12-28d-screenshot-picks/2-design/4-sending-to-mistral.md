---
created: 2026-12-28
updated: 2026-12-28
---

# Sending To Mistral

Which image goes, what the request holds, what happens when it fails, and what is logged.

## Which Image Is Sent

The preview size, from ImageReader.readImage. Read in Immich v4.0.1's code on 2026-12-28:

| Size      | What Immich returns by default                                                           | Verdict                                             |
|-----------|------------------------------------------------------------------------------------------|-----------------------------------------------------|
| thumbnail | WebP, with the shorter side at 360 pixels                                                | Small text is lost                                  |
| preview   | JPEG at quality 80, with the shorter side at 1440 pixels                                 | A phone screenshot, under 1440 wide, loses no width |
| full-size | The original file for PNG, JPEG, AVIF and BMP. Otherwise the preview, unless switched on | Larger, and Mistral does not take AVIF or BMP       |

Mistral takes JPEG and WebP, the formats a preview can have, up to 20 MB each. It scales an image down to the model's own limit, which it does not publish for this model.

The page sends isEdited with each ID, as it does when it shows a photo. Without it, a cropped screenshot would go to Mistral uncropped.

## The Request To Mistral

- A POST to https://api.mistral.ai/v1/chat/completions, with the key as a bearer token.
- The body holds model, messages, temperature 0, and response_format of type json_schema with strict true.
- The image is an image_url part holding a data URL, built from the content-type Immich gives.
- The instructions sit in the system message, since a third-party model may ignore descriptions in the schema. The ResponseFormat entry in [Mistral's API definition](https://docs.mistral.ai/openapi.yaml) says so.
- The default model is deepseek-v4-1-flash-1017. On 2026-12-28 the API answered 400, "Invalid model", to its replacement, 1214, and did not list it.

## Failures And Cancelling

- Mistral answers 429, 500, 502, 503 or 504: MistralRequestSender (new) waits 2 s and tries again, then 8 s and tries once more. Its docs call these passing, and ask for a retry.
- Any other error, or a third such answer: a MistralError (new) ends the whole reading, since a wrong key, model or budget would fail every screenshot. PageServer answers 502 with the message.
- An ImmichError from fetching an image ends it in the same way.
- The first failure aborts the requests under way and those still waiting, so no more images are sent.
- The merge request failing also ends the reading. Trying again sends the screenshots again.
- No answer at all is a MistralError reading "Could not reach Mistral".
- Cancelling ends a wait between tries as well. It aborts the page's request. The server sees that through request.signal and aborts its own.
- The message for 401 is "Mistral rejected the API key". Others read "Mistral answered 402: API budget exhausted.", with the message field of Mistral's error cut to 200 characters. With no message field, it reads "Mistral answered 422." alone. Its detail field is never shown or logged, since it can repeat what was sent.

Bun closes a request that has had no answer for 255 s, and a long selection can take more. main.ts calls Bun's server.timeout with 0 for this one path. Tested with Bun 1.3.13: a 14 s answer survived a 1 s limit with it, and failed without.

## Logging

All in PageServer, as today. No line holds a name, a summary, a quote or an answer.

| Priority | Point                     | Level | Message shape                                                                                             |
|----------|---------------------------|-------|-----------------------------------------------------------------------------------------------------------|
| 1        | PageServer.answerError    | ERROR | Mistral call failed: METHOD PATH, status STATUS: MESSAGE                                                  |
| 2        | PageServer.logPicks (new) | WARN  | Weekly picks read: N screenshots, N picks, N quotes, N with nothing found, N unusable, repeats not merged |
| 3        | PageServer.logPicks (new) | INFO  | The same, when no answer was unusable and the repeats were merged                                         |

"repeats not merged" is left out when they were.
