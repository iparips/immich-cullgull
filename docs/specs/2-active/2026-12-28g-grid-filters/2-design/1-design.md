---
created: 2026-12-28
updated: 2026-12-28
---

# Design: Grid Filters

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [Interfaces, Styles And Wireframes](#interfaces-styles-and-wireframes)
5. [Unit Tests](#unit-tests)
6. [Build Order](#build-order)
7. [Out Of Scope](#out-of-scope)
8. [References](#references)

## Goal

The grid filters by star and by orientation as well as by mark and year, and the console's View section shows filter, sort and group as three spaced blocks. The three filters become one value, PhotoFilter (culling, new), so that every caller passes one thing.

## Behaviour Change

| Concern                    | Today                                                | New                                                                   |
|----------------------------|------------------------------------------------------|-----------------------------------------------------------------------|
| Marks filter               | Four buttons                                         | A dropdown of six, with Starred, and Starred or Picked                |
| Orientation                | No filter                                            | A dropdown: All orientations, Landscape, Portrait                     |
| View section               | One run of controls, evenly spaced                   | Three blocks with a wider gap between them                            |
| R                          | Switches between Unpicked and All                    | Does nothing                                                          |
| Keys after a mouse choice  | Ignored until a click elsewhere                      | Work at once                                                          |
| Label of the grid's delete | Delete the 50 unpicked of 2024                       | Delete the 50 unpicked of 2024 (20 hidden), when filters hide some    |
| What that delete takes     | Every unpicked photo of the year                     | No change                                                             |
| Open photo                 | Stays listed whatever its mark, but not another year | Stays listed whatever its mark, orientation or year                   |

## Behaviour Sequence

```mermaid
sequenceDiagram
    actor User
    participant View as ViewSection [Page Views]
    participant Choice as ChoiceSelect [Page Views, new]
    participant Album as CullAlbum [Culling]
    participant Filter as PhotoFilter [Culling, new]
    participant Console as GridConsole [Page Views]

    alt "today"
        User->>View: click a filter button
        View->>Album: getListedPhotos
        Album-->>View: photos of that mark and year
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Choice: choose Landscape
            Choice->>View: onChoose
            Note over Choice: gives up the focus after a mouse choice
            View->>Filter: setOrientation
            Filter-->>View: PhotoFilter
        end
        View->>Album: getListedPhotos
        rect rgba(46, 160, 67, 0.35)
            Album->>Filter: passes
            Filter-->>Album: whether each photo shows
        end
        rect rgba(46, 160, 67, 0.35)
            Console->>Album: countHiddenUnpicked
            Album-->>Console: a count
        end
        alt "some unpicked are hidden"
            Note over Console: label ends with the hidden count
        else "none are hidden"
            Note over Console: label as today
        end
    end
```

Green: calls the change adds.

## Interfaces, Styles And Wireframes

- [2-interfaces.md](2-interfaces.md) - every new and changed type, with its construction sites
- [4-styles-and-readme.md](4-styles-and-readme.md) - the spacing of the blocks, and the README's new text
- [wireframes](wireframes/1-index.md) - the album grid, with three filters chosen

## Unit Tests

In [unit-tests](unit-tests/1-index.md).

## Build Order

1. PhotoFilter (culling, new) with the four marks and the year it covers today. CullAlbum.getListedPhotos and GridArrangement take it. Nothing changes on screen, except that an open photo from another year stays listed.
2. ChoiceSelect (page views, new), the dropdowns and the three blocks. R goes, with its README row.
3. Starred, Starred or Picked, and the orientation, with the hidden count and the rest of the README text.

## Out Of Scope

Keeping the filters in the address, which 2026-12-27d-view-addresses does. Its GridFilter (page address) would then wrap PhotoFilter.

## References

- [Requirements](../1-requirements/1-requirements.md), [their decisions](../1-requirements/decisions/1-index.md) and [this design's assumptions](3-decisions.md)
- src/culling/cull-album.ts:6 - MarkFilter, which moves out
- src/culling/cull-album.ts:71-84 - CullAlbum.getListedPhotos (culling)
- src/page/hooks/grid/grid-arrangement.ts - every method changes or goes
- src/page/hooks/grid/use-album-grid.ts:62-65 and 110-113 - the ports behind R, and the listing
- src/page/hooks/grid/grid-actions.ts:16 and 69-71 - R
- src/page/views/grid/album-grid.tsx:26 - the key that remakes the grid for a new year
- src/page/views/album-view.tsx:69 - the list behind one open photo
- src/page/views/grid/console/ - view-section.tsx for the three blocks, and grid-console.tsx:58-70 for the delete's label
- src/page/styles.css:190-233 - the console's controls
