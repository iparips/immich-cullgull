---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions

## D1: What does X do when some or all of the selected photos are already culled? [resolved 2026-12-28]

### Decision

Option 2, with a key of its own to undo it. The user: culled photos stay culled, and only un-culling with U restores them.

### Problem

Pressing the cull key on a culled photo takes the cull off. With several photos selected, some may be culled and others not.

Scenario: the user selects five photos in the grid, two of them already culled, and presses X. They then see they chose the wrong five, and press X again.

### Option 1: Cull All, Then Undo When All Are Culled

The first X culls the other three, so all five are culled. The second X takes the cull off all five.

Pros
- X still works as an undo, as it does on one photo.

Cons
- The undo also clears the two culls made earlier, and does not bring back picks the first X removed.

### Option 2: Only Ever Cull

The first X culls the other three. The second X does nothing.

Pros
- X on a selection can never remove a cull, as in Lightroom.

Cons
- A mistaken X on 50 photos takes 50 presses to undo.

### Recommendation

Option 1: a mistake across many photos needs a quick way back.

## D2: Does "Bring back the culled" move from Shift+C to Shift+X? [resolved 2026-12-28]

### Decision

Option 1. The user: yes.

### Problem

Side by side, the button reads "Bring back the culled (Shift+C)". Its key was chosen to pair with C, which will no longer cull.

Scenario: the user culls three photos side by side with X, then wants them back.

### Option 1: Move It To Shift+X

The user presses Shift+X, the cull key with Shift. Shift+C does nothing.

Pros
- One letter covers culling and its undo.

Cons
- One more key to relearn.

### Option 2: Keep Shift+C

The user presses Shift+C, a letter with no other use.

Pros
- Nothing changes beyond what was asked for.

Cons
- The key no longer hints at what it does.

### Recommendation

Option 1: the two keys were a pair, and stay one.

## Assumptions

- X never takes a cull off a single photo either, since D1's answer names U as the only key that does. If X should still toggle one photo, only the focused-photo case changes.
- U acts on the whole selection, as X does, since a mistaken X on many photos needs one press to undo. If it should act on the focused photo alone, undoing takes one press per photo.
- U removes only a cull, never a pick. If it should clear picks too, as in Lightroom, it needs a wider rule.
- U does not bring back a pick that X removed, except that a favourite becomes picked again, as today. If it should, the page must remember the mark each photo had before X.
- The "Culled" button on each photo still takes the cull off when clicked, and P on a culled photo still picks it instead. If U should be the only way back, both need to change.
- P still picks only the focused photo, however many are selected, since only X was asked to act on them all. If P should match, it is a small addition to the same code.
- Each photo's cull is saved to Immich with its own request, one after another, as now. If that proves slow for hundreds of photos, the server needs a request that marks many at once.
