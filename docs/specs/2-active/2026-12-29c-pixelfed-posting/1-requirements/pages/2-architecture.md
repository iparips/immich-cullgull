---
created: 2026-12-31
updated: 2026-12-31
---

# Architecture of the Posting Feature

This covers the whole [posting idea](../../../../1-ideas/2026-12-29-idea-photo-cross-posting/index.md), from culling to Instagram.

```mermaid
flowchart LR
    subgraph Browser["Your Browser"]
        CullingPage["Culling Page [Culling]<br/>pick, cull, add to album"]
        SettingsPage["Settings [Posting, new]<br/>Immich key, album, tag pattern, accounts"]
        InboxPage["Inbox [Posting, new]<br/>what needs you"]
        UngroupedPage["Ungrouped [Posting, new]<br/>a grid of loose photos, to select and group"]
        GroupsPage["Groups And History [Posting]<br/>review the text, approve or publish now"]
        QueuePage["Queue [Posting, new]<br/>what goes out when, and in which order"]
    end

    subgraph Container["Cullgull Container"]
        CullingServer["Culling Server [Culling]<br/>Responsibility: culls albums, with its own key"]
        Settings["Settings And Accounts [Posting]<br/>Responsibility: keeps keys, album, tag pattern and sign-ins"]
        Groups["Inbox And Groups [Posting]<br/>Responsibility: reads and writes the tags that group photos, and finds what is missing"]
        Drafting["Drafting [Posting]<br/>Responsibility: suggests captions, hashtags and alt text to edit"]
        Schedule["Schedule [Posting]<br/>Responsibility: keeps the Queue in order, and publishes from it at set times"]
        Publisher["Publisher [Posting]<br/>Responsibility: prepares photos, and posts each group once"]
        ImagePort["Image Port [Posting]<br/>Responsibility: serves photos at temporary addresses"]
        Store[("Database And Prepared Photos [Posting]<br/>encrypted keys, captions, history")]
    end

    Immich["Immich [Immich]<br/>photos, albums, tags"]
    Mistral["Mistral [Mistral]"]
    Ntfy["Phone Alerts [ntfy]"]
    Pixelfed["Pixelfed [Pixelfed]"]
    Instagram["Instagram [Meta]"]

    CullingPage --> CullingServer --> Immich
    SettingsPage --> Settings --> Store
    InboxPage --> Groups --> Store
    UngroupedPage --> Groups
    GroupsPage --> Publisher --> Store
    Groups --> Drafting --> Store
    GroupsPage --> Drafting
    Groups --> Immich
    Drafting --> Mistral
    GroupsPage --> Schedule
    QueuePage --> Schedule
    Schedule --> Publisher
    Schedule --> Store
    Schedule -->|"later"| Ntfy
    Publisher --> Immich
    Settings --> Pixelfed
    Settings --> Instagram
    Publisher --> Pixelfed
    Publisher --> Instagram
    Instagram -->|"fetches photos, through Tailscale"| ImagePort
    ImagePort --> Store

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef current fill:#0d47a1,stroke:#90caf9,color:#ffffff
    classDef proposed fill:#8a3b00,stroke:#ffb74d,color:#ffffff
    classDef later fill:#4a148c,stroke:#ce93d8,color:#ffffff
    classDef outside fill:#424242,stroke:#bdbdbd,color:#ffffff
    class CullingPage,CullingServer,Store built
    class GroupsPage,Publisher current
    class SettingsPage,InboxPage,UngroupedPage,QueuePage,Settings,Groups,Drafting,Schedule proposed
    class ImagePort later
    class Immich,Mistral,Ntfy,Pixelfed,Instagram outside
```

Arrows: uses-relationship (client to supplier).

| Colour | Meaning                                                                                      |
|--------|----------------------------------------------------------------------------------------------|
| Green  | Built. The database so far holds only the account                                            |
| Blue   | Designed, not built                                                                          |
| Orange | Required, not designed. The Pixelfed sign-in in it is built, and grouping by tag is designed |
| Purple | Later milestones                                                                             |
| Grey   | Outside services                                                                             |

- Culling and posting share a container, but use different Immich keys. The posting album is the only link between them.
- "Publish now" and the schedule both publish through the Publisher, so the protection against double posts covers both.
- Only the image port will face the internet. Instagram fetches photos from an address, while Pixelfed takes uploads.
