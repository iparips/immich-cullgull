---
created: 2026-12-28
updated: 2026-12-28
---

# Design Decisions

No decision is open. The number of screenshots in a request is settled in [3-reading-screenshots.md](3-reading-screenshots.md), and the image size in [4-sending-to-mistral.md](4-sending-to-mistral.md).

## Assumptions

- The model copies a quote word for word. Nothing on the page can check that, so the user compares it with its screenshot. If it often tidies the words, another model goes in MISTRAL_MODEL.
- The model tells a photo of a product from any other photo. If it lists a photo selected by mistake, the caption beside the list shows it, and the user goes back and takes it out of the selection. If that happens often, the wording of kind changes.
- The model tells a quote from an article about something. If it often mixes them up, the wording of kind in its instructions changes.
- DeepSeek V4.1 Flash 1214 follows a strict JSON schema with an image in the request. Mistral lists both features for it, but the pair is untested here. If it does not, answers count as unusable, and another model goes in MISTRAL_MODEL.
- It reads small text in a preview. Its largest image size is not published. If a wide desktop screenshot is misread, the server would have to cut it into parts, still as one request.
- The model leaves an address out when it is cut off, as it is told to. The server catches the usual signs of a short one, but not one the model completed itself. If that happens, addresses should be left out altogether.
- An address shown without its scheme works with https://. If a site has only http, that link fails and the user corrects it in Obsidian.
- Four requests at once stay within the user's rate limit at Mistral, with two waits when they do not. If readings still fail with 429, the number at once goes down.
- Immich makes previews as it does by default. If the user has made them smaller in Immich's settings, small text suffers, and the size to send becomes full-size.
- The user checks the list before pressing the button. A merge of two different things would delete both screenshots under one line, and only the captions beside the list show it. The undo button and Immich's trash are the way back.
- The user pastes the list before copying anything else. If the clipboard is overwritten first, the list is gone, and the screenshots have to be restored and read again.
