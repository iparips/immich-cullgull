---
created: 2027-01-02
updated: 2027-01-02
---

# Design: The Queue and Its Schedule

## Table of Contents

1. [Goal](#goal)
2. [The Parts](#the-parts)
3. [Behaviour Change](#behaviour-change)
4. [Behaviour Sequence](#behaviour-sequence)
5. [Logging](#logging)
6. [Out Of Scope](#out-of-scope)

## Goal

Approved groups wait in a Queue, and one goes to Pixelfed at each posting time with no page open. A posting time never sends two groups, and no group is sent twice.

- [3-one-group-per-time.md](3-one-group-per-time.md) - what is saved around a posting time, and why that holds through a restart, sleep, a clock change, a retry and "Publish now". Read this first
- [4-queue.md](4-queue.md) - approving, what takes a group out, pausing, and the tables
- [5-pages.md](5-pages.md) - what each page shows and says
- [interfaces](interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-tasks.md](6-tasks.md) and [7-docs.md](7-docs.md) - the commits with their source lines, and the text of the docs
- [8-decisions.md](8-decisions.md) - assumptions only
- [wireframes](wireframes/01-index.md) - the Queue, a group's page and the posting times

It builds on [Publishing](../../3-publishing/index.md), which is built. What joins it to [Suggested text and Inbox](../../7-suggested-text-and-inbox/index.md) is not designed yet, as that design is not on main.

## The Parts

| Package  | State   | Keeps or does                                                                       |
|----------|---------|-------------------------------------------------------------------------------------|
| settings | New     | The posting days, time and zone, and the moments they give                          |
| queue    | New     | The approved groups, their order, the pause, and what the latest posting time did   |
| schedule | New     | Approves a group, and publishes the first one when a posting time comes             |
| others   | Changed | Each failure says whose fault it was, and each attempt which posting time it serves |

queue and schedule are two packages, where the architecture has one. PostsViewReader (Posting) has to read the Queue, and schedule uses publishing, which uses PostsViewReader. In one package that would be a circle.

## Behaviour Change

| Concern                | Today                                       | New                                                                       |
|------------------------|---------------------------------------------|---------------------------------------------------------------------------|
| What publishes a group | "Publish now" alone                         | Also each posting time                                                    |
| Groups                 | Every group that is not published           | Without the queued ones. One that left the Queue by itself says why       |
| A failed post          | Keeps its reason as text                    | Also whose fault it was: the server's, the group's, or the access         |
| An attempt             | Keeps its account, caption and times        | Also the posting time it serves, or none for "Publish now"                |
| Reading the album      | On "Refresh", and after tags change         | Also at each try of a posting time. Each reading checks the queued groups |
| Times on the page      | In the browser's zone                       | In the zone saved in Settings, once there is one                          |
| The bar                | Ungrouped, Groups, History, Settings        | Also Queue, with its number                                               |
| Settings               | Empty                                       | The posting days, time and zone                                           |
| The page               | Polls only while a group is sent or unknown | Also asks every 15 seconds whether the Queue changed                      |
| At start               | Looks for each unknown post                 | Then starts the schedule                                                  |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Clock as SchedulePulse [Posting, new]
    participant Runner as ScheduleRunner [Posting, new]
    participant Turns as TurnRepository [Posting, new]
    participant Try as TurnTrier [Posting, new]
    participant Importer as AlbumImporter [Posting]
    participant Publisher as PostPublisher [Posting]
    participant Store as DeliveryRepository [Posting]

    alt Today
        Note over Clock: nothing runs by itself, and only the page publishes
    else New
        rect rgba(46, 160, 67, 0.35)
            Clock->>Runner: runDue
            Runner->>Turns: open
            Note over Turns: saves the posting time, and counts later ones from now
            Runner->>Try: tryNext
            Try->>Turns: saveTry
            Note over Turns: saves the next try before this one begins
            Try->>Importer: importChosen
            Note over Try: nothing is awaited from here to the save in begin
            Try->>Publisher: start
            Publisher->>Store: begin
            Note over Store: the attempt holds the posting time, in one transaction
            Publisher-->>Try: PublishStarted
        end
        alt Published, or the group is at fault
            rect rgba(46, 160, 67, 0.35)
                Runner->>Turns: end
                Note over Runner: the group leaves the Queue
            end
        else A server is at fault, or the answer is lost
            rect rgba(46, 160, 67, 0.35)
                Note over Runner: waits for the saved next try, and then looks first if the post is unknown
            end
        end
    end
```

Green: calls the change adds.

## Logging

All by ScheduleLogger (Posting, new), which writes IDs, times and error names alone.

| Priority | Point                 | Level | Message shape                                         |
|----------|-----------------------|-------|-------------------------------------------------------|
| 1        | SchedulePulse.start   | ERROR | Schedule failed: {error name}                         |
| 2        | TurnTrier.tryNext     | ERROR | Album not read for {posting time}: {cause}            |
| 3        | ScheduleRunner.runDue | INFO  | Posting time {posting time}: opened {seconds} s later |
| 4        | TurnRunner.run        | INFO  | Posting time {posting time}: {outcome}, post {id}     |
| 5        | TurnTrier.tryNext     | WARN  | Post {id} left the Queue: stopped before it was sent  |

PublishingLogger (Posting) already logs each attempt and each look.

## Out Of Scope

- Joining the Inbox and suggested text, until their design is on main.
- Alerts on the phone.
- More than one time a day, and a time for one group alone.
