---
created: 2026-12-28
updated: 2026-12-28
---

# Requirements Review Notes

## Requirements Review

2026-12-28. The reviewer said not ready. Eight findings are fixed. D5, which the ninth was parked as, has since been answered, so the stage is ready.

### Req-1: Levelled HEIC and raw photos could be made from a small preview [parked]

Immich v4.0.1 makes no full-size image for these by default, and sends its preview instead without saying so. The assumption promised a copy made from the full-size image.

Parked: D5 in [the decisions](decisions/6-iphone-and-raw-photos.md).

### Req-2: In Scope contradicted the live photo assumption [fixed]

In Scope stored every crop without a tilt as an edit, while Immich refuses to edit live photos.

Fixed: In Scope now gives live photos a new still photo, with a warning first.

### Req-3: View-only albums would have been changed [fixed]

Immich's copy call adds the new photo to every album without checking the user's role. In Scope also had the original leave every album.

Fixed: In Scope states the exception, and the assumption says why the page adds to albums itself.

### Req-4: Nothing said what happens to a cull [fixed]

A cull is a tag, so copying tags would have marked the new photo for deletion.

Fixed: the new photo takes no cull, and Undo gives the original its cull back.

### Req-5: References misled on the keys and buttons [fixed]

photo-actions.ts holds what they do, not the buttons. use-shortcuts.ts ignores keys while a slider has the focus, so Escape would fail.

Fixed: photo-toolbar.tsx and use-shortcuts.ts are now listed, with that warning.

### Req-6: The request sender drops Immich's reason [fixed]

In Scope has the page say why Immich refused, and immich-request-sender.ts reports only the status.

Fixed: its reference now says so.

### Req-7: Two checks did not set up what they check [fixed]

The backup and Undo checks expected albums and a favourite that their Given did not name.

Fixed: both now use the tilted favourite photo from Setup.

### Req-8: Three assumptions named no consequence [fixed]

The ones on earlier turns, API permissions and faces did not say what changes if they are wrong.

Fixed: each now does.

### Req-9: The story was only paraphrased [fixed]

A cold reader could not judge the scope against the user's words.

Fixed: Motivation now quotes the request.
