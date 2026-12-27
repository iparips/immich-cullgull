---
created: 2026-12-28
updated: 2026-12-28
---

# What The Delete Buttons Do

## D1: Does the album grid keep its "Delete the unpicked" button? [resolved 2026-12-28]

### Decision

Option 2. The user: yes. Picking and then deleting the rest lets the user pick only the photos they are drawn to, without going over every photo in the album.

### Problem

The album grid has a "Delete the unpicked" button, except in the timeline. It takes every photo that is not picked or marked to archive, those not looked at included. The list of actions asked for in the grid has only "Delete the culled". Side by side, a button of the same name stays.

Scenario: an album has 300 photos, 20 of them picked. The user has looked at 200, and wants only the picks left.

### Option 1: Remove It

The user selects the photos to go, presses X, then "Delete the 280 culled".

Pros
- In the grid, only photos marked for deletion are ever deleted.

Cons
- Clearing an album down to its picks takes a few more steps.

### Option 2: Keep It

The user presses "Delete the 280 unpicked". The 100 not looked at go too.

Pros
- One press clears an album down to its picks.

Cons
- It skips planning: photos nobody marked are deleted.

### Recommendation

Option 1: in the grid most photos are out of view, so each deletion should be planned.

## D4: Does "Delete the unpicked" also delete the culled photos? [resolved 2026-12-28]

### Decision

Option 1. The user: yes, it deletes the culled too.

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

## D5: Does "Delete the culled" close the group? [resolved 2026-12-28]

### Decision

Option 1. The user: go with the recommendation.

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
