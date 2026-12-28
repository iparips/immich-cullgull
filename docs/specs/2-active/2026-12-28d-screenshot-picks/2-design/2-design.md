---
created: 2026-12-28
updated: 2026-12-28
---

# Weekly Picks Design

Every class in these design files belongs to this repo's culling page or its server, unless said otherwise. Marked (new) means this change adds it. Line numbers are those of commit 5b4e47b, with the grid console merged.

## Goal

The user sends selected screenshots to a model at Mistral, and gets a markdown list of the picks and quotes in them. One button copies the list and moves the screenshots in it to Immich's trash. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-reading-screenshots.md](3-reading-screenshots.md) - what the model is asked, how each answer ties to its screenshot, and how answers are checked and merged
- [4-sending-to-mistral.md](4-sending-to-mistral.md) - the image size, the request, what happens when it fails or is cancelled, and the log
- [5-weekly-picks-screen.md](5-weekly-picks-screen.md) - the button, the screen, leaving and coming back, the markdown, one screenshot large, and the two other specs this one meets
- [wireframes](wireframes/1-index.md) - what the grid and each state of the new screen look like
- [interfaces](interfaces/1-index.md) - every new and changed type
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-tasks.md](6-tasks.md) - the build order, and what to check by hand while building
- [7-readme-text.md](7-readme-text.md) - the new text for the README, .env.example and AGENTS.md
- [8-decisions.md](8-decisions.md) - the assumptions. No decision is open

## Behaviour Change

| Concern                      | Today                                    | New                                                                   |
|------------------------------|------------------------------------------|-----------------------------------------------------------------------|
| Photos leaving this computer | None                                     | The selected ones go to Mistral, after a press of the button          |
| Settings                     | Two required, one optional               | Two more optional: MISTRAL_API_KEY and MISTRAL_MODEL                  |
| Grid, with photos selected   | Can view, group or archive them          | Can also summarise them with Mistral                                  |
| Views of an album            | Grid, one photo, side by side            | The weekly picks screen as well                                       |
| Grid's selection             | Lost whenever another view opens         | Back again after the weekly picks screen. Still lost after the others |
| useCopy's copy function      | Returns nothing                          | Returns whether the copy worked                                       |
| Server's time limit          | 255 s without an answer, for any request | None for reading screenshots. The rest are unchanged                  |
| Server's log                 | Moves, refusals and Immich's errors      | Mistral's errors, and the counts of each reading, as well             |

## Reading, Then Copying And Deleting

```mermaid
sequenceDiagram
    actor User
    participant Screen as WeeklyPicksView [Culling Page, new]
    participant Session as CullSession [Culling Page]
    participant Reader as WeeklyPicksReader [Page Server, new]
    participant Shot as ScreenshotReader [Page Server, new]
    participant Merger as PickMerger [Page Server, new]
    participant Mistral as Chat Completions API [Mistral]

    alt "today"
        User->>Session: archivePhotos
        Note over Session: archives the selected, and nothing reads them
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            User->>Screen: open with the selected photos
            Screen->>Reader: read
            loop "each screenshot, four at once"
                Reader->>Shot: read
                Shot->>Mistral: one preview image
                Mistral-->>Shot: kind, name, text, source, address
                Note over Shot: ties the answer to the ID it sent, never to one in the answer
            end
            alt "a request to Mistral fails"
                Reader-->>Screen: MistralError
                Note over Reader: stops the requests not yet answered
                Note over Screen: says why, and offers to try again
            else "every screenshot is answered"
                Reader->>Merger: mergeRepeats
                Merger->>Mistral: the numbered picks, no image
                Mistral-->>Merger: which numbers are one thing
                Note over Merger: an answer that breaks a rule merges nothing
                Reader-->>Screen: WeeklyPicks
            end
            User->>Screen: press Copy and delete
            Note over Screen: copies first, and stops there if that fails
            Screen->>Session: trashUnpicked
            Note over Screen: returns to the grid once every photo is in the trash
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- Editing the list on the page, per D2.
- Keeping the list, or giving the screen an address.
- Finding screenshots among the photos.
- A count of how many screenshots are read so far. The screen says that it is working.

## References

- [Requirements decisions](../1-requirements/decisions/1-index.md) - D1 to D4
- src/main.ts:68-101 - builds the services, and starts the server
- src/server/server-config.ts:9-40 - the settings, FULL_SIZE_MEMORY_GB among them
- src/server/routes/route.ts:8-18, src/server/routes/api-routes.ts:10-12 and src/server/routes/album-routes.ts:34-47 - the services, the list of routes, and what an album's answer holds
- src/server/page-server.ts:32-62 - logging moves, and answering errors
- src/immich/image-reader.ts:14-23 - fetches one image at one of three sizes
- src/page-api/page-api.ts:66-69 - the helper that posts
- src/culling/group-rest.ts:15-29 and src/server/moves/photo-mover.ts:23-37 and 56-72 - what deleting the unpicked takes, with no pick needed
- src/page/hooks/use-copy.ts:17-21 - swallows whether the copy worked
- src/page/hooks/use-screen.ts:10-87 - which view shows, and the grid's place
- src/page/hooks/grid/use-photo-selection.ts:12-16 and src/page/hooks/grid/use-album-grid.ts:15-49 and 95-108 - the selection, and leaving the grid
- src/page/hooks/grid/grid-opener.ts:4-43 - what opens another view from the grid
- src/page/hooks/move-actions/move-action-factory.ts:17-71 - the buttons that delete or archive
- src/page/views/grid/console/grid-console.tsx:23-46 and src/page/views/sections/commit-section.tsx:5-24 - the console, and its Commit section
- src/page/session/moves/session-photo-mover.ts:28-32 - deletes the unpicked, and says whether all went
- src/page/views/album-view.tsx:38-91 - the choice of view
