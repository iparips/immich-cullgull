---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: The Marks Filter

## D3: Does "Unpicked" still include culled photos? [resolved 2026-12-28]

### Decision

Option 1. The user: yes, it still includes them.

### Problem

Unpicked shows every photo without a pick, so culled photos appear under both Unpicked and Culled. "Delete the unpicked" counts them the same way.

Scenario: an album has 50 photos, of which 10 are picked and 5 culled. You choose Unpicked to find what is left to judge.

### Option 1: Keep The Culled In

Shows 40 photos, the 5 culled among them.

Pros
- "Unpicked" means the same in the filter as in "Delete the unpicked".

Cons
- A photo you cull stays in view, among those still to judge.

### Option 2: Leave The Culled Out

Shows the 35 photos with neither mark. A photo disappears from the list as soon as you cull it.

Pros
- The list shrinks to nothing as you work, so it shows what is left to do.

Cons
- "Delete the unpicked" would delete culled photos that the Unpicked filter does not show.

### Recommendation

Option 1: a filter that shows fewer photos than the delete of the same name takes is a risk.

## D2: Does "Starred and Picked" mean both at once, or either one? [resolved 2026-12-28]

### Decision

Option 2, labelled "Starred or Picked". The user: it is for looking at the photos I liked, then putting them into my photo frame album.

### Problem

Starring a photo also picks it. A starred photo stops being picked only when you unpick or cull it. So nearly every starred photo is picked, and the two readings give very different lists.

Scenario: an album has 10 starred photos, 1 of which you unpicked, and 30 more picked without a star.

### Option 1: Both At Once

Shows the 9 photos that are starred and still picked. Starred shows 10, and Picked shows 39.

Pros
- It is the plain meaning of "and".

Cons
- It nearly repeats Starred, differing only by starred photos you unpicked or culled.

### Option 2: Either One

Shows 40 photos: the 39 picked and the 1 starred but unpicked. The label becomes "Starred or Picked".

Pros
- It shows everything you have marked as worth keeping, by either means.

Cons
- It nearly repeats Picked, differing by the same few photos.

### Recommendation

Option 1: it is what the label says. Either way the choice adds little, so dropping it is also reasonable.

## D1: Is the marks filter a dropdown or a set of buttons? [resolved 2026-12-28]

### Decision

Option 1. The user chose the dropdown.

### Problem

The filter is four buttons in two columns: All, Unpicked (R), Picked and Culled. Two more choices make three rows of buttons, under a year filter that is a single dropdown.

A dropdown has one trap, which concerns the photo shortcuts, such as P to pick and X to cull. After you choose from a dropdown, the browser keeps sending key presses to it, and the page ignores them until you click elsewhere. The year and sort dropdowns do this already.

Scenario: you choose Unpicked with the mouse, then press P to pick the focused photo.

### Option 1: A Dropdown That Gives The Keyboard Back

One line, the same shape as the year above it. It lets go of the keyboard once you choose, so P picks the photo. The year and sort dropdowns get the same fix.

Pros
- The filter block is two matching lines, and a seventh choice would take no more room.
- Shortcuts work straight after changing the year or the order too.

Cons
- Changing the filter takes two clicks rather than one.
- The other choices are hidden until it is opened.

### Option 2: Six Buttons

Three rows of two, with the current choice pressed. P picks the photo, as now.

Pros
- One click to change, with every choice in view.

Cons
- It is the tallest control in the console, and "Starred and Picked" is a tight fit in half its width.

### Recommendation

Option 1: you choose one of six, which suits a dropdown.
