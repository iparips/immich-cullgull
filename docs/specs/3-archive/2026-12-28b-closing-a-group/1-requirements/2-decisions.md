---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions

## D1: Does "Delete the unpicked" also delete the culled photos? [open]

### Problem

A culled photo is also not picked, so "unpicked" can be read either way. The album grid already has a "Delete the unpicked" button, and that one takes the culled too.

Scenario: a group of six has one photo picked, two culled and three with no mark. The user presses "Delete the unpicked".

### Option 1: Delete Both

Five photos go, and only the pick is left. The button reads "Delete the 5 unpicked".

Pros
- One press finishes the group, as "Delete the rest" does today.
- The same words mean the same thing in the grid and in a group.

Cons
- The two buttons' counts overlap: 5 unpicked, 2 culled.

### Option 2: Delete Only Those With No Mark

Three photos go, and the pick and the two culled are left. The button reads "Delete the 3 unpicked".

Pros
- Each photo belongs to one button at most.

Cons
- Finishing a group with culled photos takes two presses.
- The grid's button of the same name does something else.

### Recommendation

Option 1: it keeps one press to finish a group, and matches the grid.

## D2: Does "Delete the culled" close the group? [open]

### Problem

Today, when nothing is picked, the button deletes only the culled and then closes the group. With a separate button, the user may still have photos left to judge.

Scenario: a group of six has two culled and four with no mark. The user presses "Delete the culled".

### Option 1: Stay In The Group

The two culled go, and the other four stay side by side. The group closes only when no photo is left in it.

Pros
- The user can clear the obvious rejects, then go on choosing among the rest.

Cons
- A user who is done needs one more press, on "Back to the grid".

### Option 2: Close It

The two culled go, and the grid shows. The four count as looked at.

Pros
- Both delete buttons behave alike.

Cons
- Choosing among the four means grouping them again.

### Recommendation

Option 1: deleting the culled says nothing about the photos left.

## D3: Does "Next group" still open the next group? [open]

### Problem

"Next group", or N, closes the group on screen and opens the next. The new rule says that closing a group returns to the album.

Scenario: the user has grouped an album into 40 groups, judged the first, and presses N.

### Option 1: Keep It

Group 2 opens. Pressing "Back to the grid" later shows the album where group 1 was opened.

Pros
- Going through many groups without deleting still takes one key each.

Cons
- One way of closing a group does not return to the album.

### Option 2: Remove It

The button and the key go. The user returns to the grid, then opens group 2 from there.

Pros
- Every way of closing a group does the same.

Cons
- Each group takes an extra step.

### Recommendation

Option 1: its name says where it goes.

## Assumptions

- "Delete the unpicked" needs a pick, as in the grid and as "Delete the rest" does today. If it should work without one, a single press could delete a whole group.
- "Delete the unpicked" also archives the photos marked for that, as today, and "Delete the culled" leaves them. If archiving should be apart, it needs a third button.
- With photos marked to archive and none picked, a button to archive them stays, and closes the group as today. If it should leave the group open, D2's answer applies to it too.
- Shift+D presses "Delete the unpicked", and "Delete the culled" has no key. If it should have one, a free key is needed.
- A group stays open when some of its photos could not be deleted, as today, so that the user sees them. If it should close, the message about them shows in the grid instead.
- Photos compared without a group get the same buttons, and return to the same place. If only groups should change, the two kinds of comparison need separate toolbars.
- The next group stays selected in the grid after one closes, so Enter opens it. If the grid should select nothing, Enter opens the first group instead.
- The view of one photo keeps the "Choose another album" link, since only the group view was named. If it should go there too, it is the same small change.
