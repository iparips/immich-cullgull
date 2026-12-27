---
created: 2026-12-28
updated: 2026-12-28
---

# How The Menu Behaves

## D1: Should photos added outside this page count towards the album at the top? [resolved 2026-12-28]

### Decision

Option 1, replaced the same day by D4: the page remembers its own adds, and uses Immich's date only until the first one.

### Problem

The menu puts the album most recently added to at the top. Photos also reach albums from Immich's own app and website.

Scenario: the user adds photos to "Beach" on this page, then adds one to "Recipes" on their phone. Back on this page, they right-click a photo.

### Option 1: Count Every Add, Using Immich's Date

"Recipes" is at the top. Immich keeps an "updated" date on each album, which changes when photos are added from anywhere.

Pros
- The order is right from the first use, and there is nothing for the page to store.

Cons
- Editing an album's details changes the same date, so a renamed album jumps to the top.
- In a shared album, someone else adding photos counts too.

### Option 2: Count Only Adds Made On This Page

"Beach" is at the top. The page remembers the last album it added to, in a file in its state folder.

Pros
- While sorting photos here, the top album is always the last one used here.

Cons
- Nothing is at the top until the first add.

### Recommendation

Option 1: it matches "most recently added to" as asked, and adding here still puts that album at the top.

## D2: Does right-click work only in the grid, or also on opened photos? [resolved 2026-12-28]

### Decision

Option 2. The user: only in the grid, to select a bunch of photos there and move them to the right place.

### Problem

Photos show in three places: the album grid, one photo opened alone, and several side by side. Only the grid has a selection.

Scenario: the user compares six photos side by side and wants the best one in "Prints".

### Option 1: Every View

The user right-clicks the photo where it is and chooses "Prints". On an opened photo, the menu acts on that photo alone.

Pros
- A photo can go to an album at the moment the user judges it best.

Cons
- Two more views to change and test, and the grid console spec is changing both as well.

### Option 2: The Grid Only

The user goes back to the grid, finds the photo and right-clicks it there.

Pros
- Less to build.

Cons
- Right-clicking an opened photo shows the browser's own menu, which looks like a fault.

### Recommendation

Option 1: the request was for right-clicking a photo, and opened photos are where the choice is made.

## D3: What does right-clicking a photo outside the selection act on? [resolved 2026-12-28]

### Decision

Option 1. The user: go with the recommendation.

### Problem

The user can right-click a photo that is not selected while others are.

Scenario: five photos are selected, and the user right-clicks a sixth.

### Option 1: That Photo Alone, Keeping The Selection

The menu says "Add 1 photo". The five stay selected afterwards.

Pros
- A selection built up by hand is never lost to a stray right-click.

Cons
- The highlighted photos are not the ones being added, so the user has to read the count.

### Option 2: That Photo Alone, Replacing The Selection

The sixth becomes the only photo selected, and the menu says "Add 1 photo". Finder and Windows Explorer work this way.

Pros
- What is highlighted is always what will be added.

Cons
- The five have to be selected again.

### Recommendation

Option 1: selecting photos in a long album takes effort, and the menu states its count.
