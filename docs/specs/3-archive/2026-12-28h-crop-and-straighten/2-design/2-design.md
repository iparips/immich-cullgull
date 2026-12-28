---
created: 2026-12-28
updated: 2026-12-28
---

# Crop And Straighten Design

Every class in these design files belongs to this repo, immich-keepers, unless Immich or react-easy-crop is named beside it. Marked (new) means this change adds it. Line numbers are those of commit dd7a95b.

## Goal

With one photo open, the user can crop it to a set shape and level its horizon. An untilted crop becomes an edit in Immich. A tilted one becomes a new photo, and the original is archived. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-saving.md](3-saving.md) - the order of the steps of a save, what each failure leaves behind, and how Undo reverses them
- [4-in-the-album.md](4-in-the-album.md) - how the cropped photo takes its place in the open album, and how the page learns that Immich has redrawn it
- [5-the-tool.md](5-the-tool.md) - the frame, the rule against blank corners, the keys and every label
- [6-tasks.md](6-tasks.md) - the build order, log lines, dependencies and the text for the docs
- [7-decisions.md](7-decisions.md) - the assumptions, with no open decision
- [8-references.md](8-references.md) - every file the change touches, with its lines
- [interfaces](interfaces/01-index.md) - every new and changed type
- [unit-tests](unit-tests/01-index.md) - the test plan
- [wireframes](wireframes/1-index.md) - the view of one photo, and the crop tool

## Behaviour Change

| Concern                     | Today                                 | New                                                               |
|-----------------------------|---------------------------------------|-------------------------------------------------------------------|
| One photo open              | No way to crop                        | "Crop (C)" opens the tool, but not for a video                    |
| Saving an untilted crop     | -                                     | An edit in Immich, on the same photo                              |
| Saving a tilted crop        | -                                     | A new JPEG in Immich, and the original archived                   |
| Any crop of a live photo    | -                                     | The same as a tilted crop                                         |
| Undo                        | Culls, deletes, archives and removals | Crops too, as "Undo crop (Z)"                                     |
| Address of a replaced photo | -                                     | Leads to the photo that replaced it, until the page is reloaded   |
| Pictures of an edited photo | Kept by the browser for a day         | Read again after each edit, since their address names its version |
| Slider with the focus       | Would swallow every key               | Keys work, since only text fields count as typing                 |
| Immich refuses a request    | The page gives the status only        | The error carries Immich's reason, and a refused crop shows it    |
| API key permissions         | Twelve                                | Sixteen. Without the new four, everything but cropping works      |
| Log lines                   | None for crops                        | One per crop saved, half saved, undone or refused                 |

## Saving A Crop

```mermaid
sequenceDiagram
    actor User
    participant Cropper as SessionCropper [Culling Page, new]
    participant Service as CropService [Page Server, new]
    participant Editor as PhotoEditor [Page Server, new]
    participant Replacer as PhotoReplacer [Page Server, new]
    participant Immich as Immich API [Immich]

    alt "today"
        Note over User: crops in Immich itself, which cannot level a horizon
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Cropper: save
            Cropper->>Service: save
            Service->>Immich: GET asset, and its edits
        end
        alt "no tilt, and not a live photo"
            rect rgba(46, 160, 67, 0.35)
                Service->>Editor: save
                Editor->>Immich: PUT edits
                Note over Editor: polls until Immich has redrawn the photo
                Editor-->>Cropper: CropOutcome with the same photo
            end
        else "tilted, or a live photo"
            rect rgba(46, 160, 67, 0.35)
                Service->>Replacer: save
                Replacer->>Immich: GET full-size picture
            end
            alt "Immich has none"
                rect rgba(46, 160, 67, 0.35)
                    Replacer-->>Cropper: CropRefusal naming the setting
                end
            else "Immich has one"
                rect rgba(46, 160, 67, 0.35)
                    Replacer->>Immich: POST the levelled photo
                    Replacer->>Immich: PUT albums and marks of the new photo
                    Note over Replacer: until here a failure leaves the original as it was
                    Replacer->>Immich: PATCH original, archived and no favourite
                    Replacer->>Immich: DELETE original from its albums and tags
                    Replacer-->>Cropper: CropOutcome with the new photo
                end
            end
        end
        rect rgba(46, 160, 67, 0.35)
            Cropper-->>User: the cropped photo, in the view of one photo
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- Free-form frames, per D3, and cropping several photos at once.
- Reading HEIC or raw originals on this page's server, per D5.
- Copying faces tagged by hand, stacks, or an album's cover from the original.
- Cropping from the grid or side by side.
