---
created: 2027-01-01
updated: 2027-01-02
---

# Components

The third C4 diagram: the key packages inside the Cullgull Server, from [3-containers.md](3-containers.md). Each is a folder in src, written in TypeScript.

```mermaid
flowchart LR
    PostsPage["Posts Page [Posting]<br/>React 19"]
    CullingPage["Culling Page [Culling]<br/>React 19"]
    Grid["photo-grid and keyboard [Shared]<br/>React 19, in the browser<br/>Responsibility: shows many photos, selects among them,<br/>and runs the keys of a page"]

    subgraph Server["Cullgull Server [Bun 1.3]"]
        Culling["Culling [Culling]<br/>src/culling<br/>Responsibility: culls albums, with its own key<br/>and its own immich package for changing photos"]
        subgraph Posting["Posting [src/posting]"]
            Routes["server [Posting]<br/>Responsibility: answers the Posts page"]
            Settings["settings [Posting]<br/>Responsibility: keeps the key, tag pattern, posting times,<br/>time zone and Mistral's tick"]
            Accounts["accounts [Posting]<br/>Responsibility: signs in, and keeps the access"]
            Groups["groups [Posting]<br/>Responsibility: keeps the album choice, finds and makes groups,<br/>checks them, and keeps their text"]
            Drafting["drafting [Posting]<br/>Responsibility: asks for suggested text, and reads the trending tags"]
            Queue["queue [Posting]<br/>Responsibility: keeps the approved groups, their order and the pause"]
            Schedule["schedule [Posting]<br/>Responsibility: approves groups, and publishes one<br/>at each posting time"]
            Publishing["publishing [Posting]<br/>Responsibility: posts each group once, and keeps the history"]
            Photos["photos [Posting]<br/>sharp<br/>Responsibility: prepares each photo as it will be sent"]
            Images["images [Posting, new]<br/>Responsibility: serves photos at temporary addresses"]
            PixelfedClient["pixelfed [Posting]<br/>Responsibility: speaks Pixelfed's API"]
            Alerts["alerts [Posting, new]<br/>Responsibility: reports a failure to the phone"]
            InstagramClient["instagram [Posting, new]<br/>Responsibility: speaks Meta's API"]
            Store["store and secrets [Posting]<br/>bun:sqlite, node:crypto<br/>Responsibility: opens the database, and encrypts the secrets"]
        end
        subgraph Shared["Shared [src/shared]"]
            ImmichClient["immich [Shared]<br/>Responsibility: reads photos and albums, writes tags"]
            MistralClient["mistral [Shared]<br/>Responsibility: asks a model, and reads its answer"]
        end
    end

    CullingPage --> Culling
    PostsPage --> Routes
    CullingPage & PostsPage --> Grid
    Routes --> Settings & Accounts & Groups & Drafting & Queue & Schedule & Publishing & Photos
    Culling --> ImmichClient & MistralClient
    Accounts --> PixelfedClient & Store
    Settings --> ImmichClient & Store
    Groups --> Settings & Accounts & Photos & ImmichClient & Drafting & Queue & Store
    Drafting --> Settings & Accounts & PixelfedClient & MistralClient & ImmichClient & Photos & Store
    Queue --> Settings & Groups & Accounts & Publishing & Store
    Schedule --> Queue & Settings & Groups & Accounts & Drafting & Publishing & Alerts
    Publishing --> Accounts & Groups & Photos & Images & PixelfedClient & InstagramClient & Alerts & Store
    Photos --> ImmichClient
    Images --> Photos

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef proposed fill:#8a3b00,stroke:#ffb74d,color:#ffffff
    classDef later fill:#4a148c,stroke:#ce93d8,color:#ffffff
    class CullingPage,PostsPage,Culling,Routes,Accounts,PixelfedClient,Store,ImmichClient,MistralClient,Grid,Groups,Photos,Publishing,Settings,Drafting,Queue,Schedule built
    class Images,InstagramClient,Alerts later
```

Arrows: uses-relationship (client to supplier).

Colours: Green: built, at least in part. Orange: required, not designed. Purple: a later milestone. The pale boxes only show which folder a package is in.

- Only key packages are drawn. The names of the orange and purple ones are suggestions, which their features' designs settle.
- "photo-grid and keyboard" are two packages. photo-grid draws the grid, its selection and its right-click menu, and keyboard runs a page's shortcuts. [Shared grid](../6-work-items/8-shared-grid/1-design/2-design.md) designs both.
- "groups" stands for groups, rules, posts-view and posting's own immich package, and "publishing" for publishing and deliveries, as the designs name them. posts-view and groups also read deliveries, to tell which groups and photos were published. The diagram leaves that arrow out. drafting stands for suggestions and drafting, and posts-view and publishing read suggestions too.
- Grouping from the Ungrouped page adds writing tags to groups, as [its design](../6-work-items/5-ungrouped/2-design/3-tagging.md) says.
- The Inbox has no package of its own. It lists what groups, drafting, queue, publishing and accounts report.
- "Publish now" and the schedule both go through publishing, so the protection against double posts covers both.
- Every time the Posts page shows is written in one place in that page, with its zone.
- Posting and culling never import each other, and the build fails if they do. What both need is in Shared.

## What Each Reaches Outside The Server

The diagram leaves out the outside systems and the stores, which are in [3-containers.md](3-containers.md).

| System or store  | Reached by                                                         |
|------------------|--------------------------------------------------------------------|
| Immich           | immich in Shared, and culling's own immich package                 |
| Mistral          | mistral in Shared                                                  |
| Pixelfed         | pixelfed                                                           |
| Instagram        | instagram. Instagram itself fetches from images, through Tailscale |
| ntfy             | alerts                                                             |
| Posting Database | store                                                              |
| Encryption Key   | secrets                                                            |
| Prepared Photos  | photos                                                             |
| Culling State    | culling                                                            |
