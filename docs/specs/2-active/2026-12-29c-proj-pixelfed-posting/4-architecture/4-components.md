---
created: 2027-01-01
updated: 2027-01-01
---

# Components

The third C4 diagram: the key packages inside the Cullgull Server, from [3-containers.md](3-containers.md). Each is a folder in src, written in TypeScript.

```mermaid
flowchart LR
    PostsPage["Posts Page [Posting]<br/>React 19"]
    CullingPage["Culling Page [Culling]<br/>React 19"]

    subgraph Server["Cullgull Server [Bun 1.3]"]
        Culling["Culling [Culling]<br/>src/culling<br/>Responsibility: culls albums, with its own key"]
        subgraph Posting["Posting [src/posting]"]
            Routes["server [Posting]<br/>Responsibility: answers the Posts page"]
            Settings["settings [Posting, new]<br/>Responsibility: keeps the key, album and tag pattern"]
            Accounts["accounts [Posting]<br/>Responsibility: signs in, and keeps the access"]
            Groups["groups [Posting, new]<br/>Responsibility: finds, makes and checks groups, and keeps their text"]
            Drafting["drafting [Posting, new]<br/>Responsibility: asks for suggested text"]
            Schedule["schedule [Posting, new]<br/>Responsibility: keeps the Queue, and publishes from it at set times"]
            Publishing["publishing [Posting, new]<br/>Responsibility: posts each group once, and keeps the history"]
            Photos["photos [Posting, new]<br/>sharp<br/>Responsibility: prepares each photo as it will be sent"]
            Images["images [Posting, new]<br/>Responsibility: serves photos at temporary addresses"]
            PixelfedClient["pixelfed [Posting]<br/>Responsibility: speaks Pixelfed's API"]
            InstagramClient["instagram [Posting, new]<br/>Responsibility: speaks Meta's API"]
            Store["store and secrets [Posting]<br/>bun:sqlite, node:crypto<br/>Responsibility: saves everything, and encrypts the secrets"]
        end
        subgraph Shared["Shared [src/shared]"]
            ImmichClient["immich [Shared]<br/>Responsibility: reads photos and albums, writes tags"]
            MistralClient["mistral [Shared]<br/>Responsibility: asks a model, and reads its answer"]
        end
    end

    CullingPage --> Culling
    PostsPage --> Routes
    Routes --> Settings & Accounts & Groups & Schedule & Publishing
    Culling --> ImmichClient & MistralClient
    Accounts --> PixelfedClient & Store
    Settings --> Store
    Groups --> ImmichClient & Drafting & Store
    Drafting --> MistralClient & Photos & Store
    Schedule --> Publishing & Store
    Publishing --> Photos & PixelfedClient & InstagramClient & Store
    Photos --> ImmichClient
    Images --> Photos

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef designed fill:#0d47a1,stroke:#90caf9,color:#ffffff
    classDef proposed fill:#8a3b00,stroke:#ffb74d,color:#ffffff
    classDef later fill:#4a148c,stroke:#ce93d8,color:#ffffff
    class CullingPage,PostsPage,Culling,Routes,Accounts,PixelfedClient,Store,ImmichClient,MistralClient built
    class Groups,Photos,Publishing designed
    class Settings,Drafting,Schedule proposed
    class Images,InstagramClient later
```

Arrows: uses-relationship (client to supplier).

Colours: Green: built, at least in part. Blue: designed, not built. Orange: required, not designed. Purple: a later milestone. The pale boxes only show which folder a package is in.

- Only key packages are drawn. The names of the orange and purple ones are suggestions, which their features' designs settle.
- "groups" stands for groups, rules, posts-view and posting's own immich package, and "publishing" for publishing and deliveries, as the designs name them.
- Grouping from the Ungrouped page adds writing tags to groups. That part is not designed.
- The Inbox has no package of its own. It lists what groups, publishing and accounts report.
- "Publish now" and the schedule both go through publishing, so the protection against double posts covers both.
- Posting and culling never import each other, and the build fails if they do. What both need is in Shared.
