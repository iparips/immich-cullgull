---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: Separating the Code

## D1: Is the mixed code split now, or when posting first needs it? [resolved 2026-12-29]

### Decision

Option 1. The user asked for a refactor that makes the separation very clear, then approved the layout that splits the Immich code.

### Problem

The src/immich package holds two classes with different jobs. AssetTrasher (Immich) moves photos to the trash, and ImageReader (Immich) reads a picture. Three other packages mix the two jobs in the same way.

Scenario: a developer starts on posting, and wants to read an album's photos.

### Option 1: Split It Now

The developer imports the album reader from src/shared. The class that trashes photos is in src/culling, where an import fails the build.

Pros
- The first posting change contains only posting code.

Cons
- What posting needs is judged from its spec, so a class may move again later.

### Option 2: Move Whole Packages Now, And Split Later

The developer finds all of src/immich in src/shared, trashing included, and must split it before starting.

Pros
- This change only moves files.

Cons
- Until the split, posting code could import the class that deletes photos.

### Recommendation

Option 1: keeping deletion out of posting's reach is much of the reason for the work.

## D2: Do screenshot summaries count as culling? [resolved 2026-12-29]

### Decision

Option 1. The user approved the layout that keeps them in culling.

### Problem

Cullgull can send selected screenshots to Mistral and list the books or films in them. That is neither culling nor posting.

Scenario: a developer looks for the code behind the "Summarise" button.

### Option 1: Keep Them In Culling

The developer finds it in src/culling, beside the grid the button sits in.

Pros
- The grid and the summaries use each other's code freely, as today.

Cons
- The culling folder holds one feature that is not culling.

### Option 2: Give Them A Fourth Folder

The developer finds it in src/screenshots, and the button in src/culling.

Pros
- Each folder does one job.

Cons
- The two sides would import each other, or need an interface built between them.

### Recommendation

Option 1: the summaries start from the grid's selection and delete through its undo.

## Assumptions

- Fallow's boundary rules can express the three sides, and run within `bun run build`. Its schema offers zones with allowed imports, but no rule has been tried here. If they fall short, ESLint's import rule has to carry them.
- A rule can name src/posting before the folder exists. If Fallow objects, the posting rule waits for the first posting code.
- Bundling the page from a new folder still writes index.html at the top of dist. If not, the bundle command needs another option.
