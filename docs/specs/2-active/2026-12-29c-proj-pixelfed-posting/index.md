---
created: 2026-12-29
updated: 2027-01-02
---

# Post tagged photos to Pixelfed on a schedule

## Status

Active.

| Section       | Cold review | Agreed     | State                            |
|---------------|-------------|------------|----------------------------------|
| Requirements  | 2026-12-31  | 2027-01-01 | 13 findings: 13 fixed            |
| Wireframes    | -           | 2027-01-01 | Brought up to date 2027-01-01    |
| Architecture  | 2027-01-01  | 2027-01-01 | 10 findings: 9 fixed, 1 rejected |
| Delivery plan | 2027-01-01  | 2027-01-01 | 10 findings: 10 fixed            |

| Work item                                                                       | Requirements | Design     | Build      | State                 |
|---------------------------------------------------------------------------------|--------------|------------|------------|-----------------------|
| 1. [Connecting Pixelfed](6-work-items/1-connecting-pixelfed/index.md)           | 2026-12-29   | 2026-12-29 | 2026-12-29 | Built                 |
| 2. [Groups and captions](6-work-items/2-groups-and-captions/index.md)           | 2027-01-01   | 2027-01-01 | 2027-01-01 | Built                 |
| 8. [Shared grid](6-work-items/8-shared-grid/index.md)                           | -            | 2027-01-01 | 2027-01-01 | Enabling. Built       |
| 5. [Ungrouped](6-work-items/5-ungrouped/index.md)                               | 2027-01-02   | 2027-01-02 | 2027-01-02 | Built                 |
| 3. [Publishing](6-work-items/3-publishing/index.md)                             | 2027-01-02   | 2027-01-02 | 2027-01-02 | Built                 |
| 7. [Suggested text and Inbox](6-work-items/7-suggested-text-and-inbox/index.md) | no           | no         | no         | Three decisions open  |
| 6. [Queue and schedule](6-work-items/6-queue-and-schedule/index.md)             | no           | no         | no         | Three decisions open  |
| 4. [Settings](6-work-items/4-settings/index.md)                                 | no           | no         | no         | Requirements drafted  |

A Posts page turns photos in one Immich album into posts on the user's Pixelfed account. The user prepares many groups ahead, and they go out one at a time on a schedule, or at once with "Publish now".

## Outstanding Decisions

Every decision still waiting for the user, in the sections and the features. Blocking ones come first. Whoever settles a decision takes its row out in the same edit, and whoever raises one adds it.

| Decision                                                                                                                                        | Blocking | Holds up                     | Recommended                                   |
|-------------------------------------------------------------------------------------------------------------------------------------------------|----------|------------------------------|-----------------------------------------------|
| [D15: When a scheduled post's answer is lost, wait for you, or sort it out?](6-work-items/6-queue-and-schedule/1-requirements/3-decisions.md)   | yes      | Design of Queue and schedule | Look again, and send again once surely absent |
| [D16: Out of reach after the last try: leave the Queue, or keep the place?](6-work-items/6-queue-and-schedule/1-requirements/3-decisions.md)    | yes      | Design of Queue and schedule | Keep the place                                |
| [D17: A posting time while you edit the next group: send it as it stands?](6-work-items/6-queue-and-schedule/1-requirements/3-decisions.md)     | no       | -                            | Wait until five minutes after the last change |
| [D18: Does the Inbox list a group that only waits for "Publish now"?](6-work-items/7-suggested-text-and-inbox/1-requirements/3-decisions.md)    | no       | -                            | Yes, as "Ready to publish"                    |
| [D19: Does Mistral write for the groups that exist before this feature?](6-work-items/7-suggested-text-and-inbox/1-requirements/3-decisions.md) | no       | -                            | Only when asked                               |
| [D20: In which language does Mistral write?](6-work-items/7-suggested-text-and-inbox/1-requirements/3-decisions.md)                             | no       | -                            | Always English                                |

## Sections

- [1-motivation.md](1-motivation/1-motivation.md) - the problem, and what is different once it is solved
- [1-requirements.md](2-requirements/1-requirements.md) - the rules every feature follows, and what is out of scope
- [2-feature-map.md](2-requirements/2-feature-map.md) - the seven features, and where each stops
- [3-acceptance-criteria.md](2-requirements/3-acceptance-criteria.md) - the checks that cross features
- [4-decisions.md](2-requirements/4-decisions.md) - seven settled decisions, and an assumption
- [5-review.md](2-requirements/5-review.md) - what the review of this section found, and how each finding was settled
- [6-first-review.md](2-requirements/6-first-review.md) and [7-second-review.md](2-requirements/7-second-review.md) - the reviews from before the split
- [Wireframes](3-wireframes/1-index.md) - each page, step by step
- [1-architecture.md](4-architecture/1-architecture.md) - Cullgull and the systems it talks to, with their technologies
- [3-containers.md](4-architecture/3-containers.md) - what runs and what is stored inside Cullgull
- [4-components.md](4-architecture/4-components.md) - the key packages inside the server, and which exist
- [5-shared-data.md](4-architecture/5-shared-data.md) - what the features share, and which package keeps it
- [6-review.md](4-architecture/6-review.md) - what the review of the architecture found
- [2-pixelfed-facts.md](4-architecture/2-pixelfed-facts.md) - how Pixelfed signs in, takes uploads and handles a repeated post
- [1-delivery-plan.md](5-delivery-plan/1-delivery-plan.md) - what is built when, the map of what needs what with its key, and which build sessions can run in parallel
- [2-decisions.md](5-delivery-plan/2-decisions.md) - two settled decisions: Mistral's text comes after the first release, and before the schedule
- [3-review.md](5-delivery-plan/3-review.md) - what the review of the delivery plan found
