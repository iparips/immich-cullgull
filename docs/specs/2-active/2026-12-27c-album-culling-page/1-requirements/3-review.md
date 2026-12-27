---
created: 2026-12-27
updated: 2026-12-27
---

# Review Notes

## Requirements Review

2026-12-27. The reviewer's verdict was not ready. Seven findings are fixed and one is rejected, so the stage is ready for design.

### Req-1: Trashing a group can remove photos the user has not seen [fixed]

An assumption let the button cover photos not on screen, with no review, because "the user is already looking at the group". That is false for groups of more than 4.

Fixed: the user settled it as D4 in [4-group-cull.md](decisions/4-group-cull.md). A group now shows all its photos.

### Req-2: The referenced client cannot list an album's photos [fixed]

The older client reads photos from the album response, which no longer holds them in v4.0.1.

Fixed: References points at the newer client.

### Req-3: Immich does not say which photos failed to move [fixed]

A trash request that includes one bad ID fails whole, with an error naming no photo.

Fixed: In Scope now asks for how many moved and which are still in the album.

### Req-4: Library counts were out of date [fixed]

Some large albums were deleted after the first counts were taken.

Fixed: every count was taken again, and grouping counts now say they count a photo once per album.

### Req-5: The full-size fallback applies to every DNG [fixed]

The DNG files checked had no full-size version in Immich.

Fixed: the assumption says so, and says raw files are not catered for, which the user confirmed.

### Req-6: Some scope has no visible source [rejected]

The reviewer could not see the whole conversation. The user agreed to the second count and to remembering looked-at photos. Refusing with no picks, keyboard picking and a review before trashing were in the proposal the user accepted.

Rejected: only taking photos out of the selection was not put to them separately. It is part of reviewing a selection, and the stage report names it.

### Req-7: An Out of Scope entry nobody proposed [fixed]

Fixed: "Choosing the best photo automatically" is removed.

### Req-8: Long bullets and compound checks [fixed]

Fixed: long bullets are split, and each acceptance check asserts one behaviour.
