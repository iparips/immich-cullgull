---
created: 2027-01-01
updated: 2027-01-02
---

# Containers

The second C4 diagram: what runs and what is stored inside Cullgull. A container here is a program or a store, as C4 uses the word. So far Docker runs one container, cullgull, which holds the server alone. Tailscale joins it in a later milestone.

```mermaid
flowchart LR
    User["Photographer [Person]"]

    subgraph Cullgull["Cullgull [Software System]"]
        subgraph Browser["Runs In The Browser"]
            CullingPage["Culling Page [Culling]<br/>React 19, TypeScript<br/>picks, culls, adds to albums"]
            PostsPage["Posts Page [Posting]<br/>React 19, TypeScript<br/>groups photos, reviews and approves posts"]
            BrowserStorage[("Browser Storage [Culling, Posting]<br/>localStorage<br/>groups to compare, recent crops, thumbnail size")]
        end
        subgraph Docker["Runs In Docker"]
            Server["Cullgull Server [Culling, Posting]<br/>Bun 1.3, TypeScript, sharp<br/>serves both pages, prepares photos, posts on schedule"]
            Tailscale["Tailscale [Posting]<br/>Serve and Funnel<br/>gives the server a login and a public image address"]
        end
        subgraph Disk["Kept On The Computer's Disk"]
            Database[("Posting Database [Posting]<br/>SQLite, secrets in AES-256-GCM<br/>account, groups, text, queue, history")]
            Prepared[("Prepared Photos [Posting]<br/>JPEG files<br/>each photo as it will be sent")]
            CullingState[("Culling State [Culling]<br/>text files<br/>last album, photos looked at,<br/>favourites that are not picks")]
            KeyFile[("Encryption Key [Posting]<br/>file, mounted read-only<br/>opens the secrets in the database")]
        end
    end

    Immich["Immich [External System]<br/>REST API"]
    Mistral["Mistral [External System]<br/>chat completions API"]
    Pixelfed["Pixelfed [External System]<br/>REST API"]
    Instagram["Instagram [External System]<br/>Meta's API"]
    Ntfy["ntfy [External System]<br/>push messages"]

    User --> CullingPage
    User --> PostsPage
    CullingPage -->|"localStorage"| BrowserStorage
    PostsPage -->|"localStorage"| BrowserStorage
    CullingPage -->|"JSON over HTTP<br/>cullgull.localhost"| Server
    PostsPage -->|"JSON over HTTP<br/>posts.cullgull.localhost"| Server
    PostsPage -->|"HTTPS, once there is a login"| Tailscale
    Server -->|"bun:sqlite"| Database
    Server -->|"file system"| Prepared
    Server -->|"file system"| CullingState
    Server -->|"file system"| KeyFile
    Server -->|"JSON over HTTP<br/>one API key per side"| Immich
    Server -->|"JSON over HTTPS"| Mistral
    Server -->|"HTTPS, OAuth 2"| Pixelfed
    Server -->|"HTTPS, OAuth 2"| Instagram
    Server -->|"HTTPS"| Ntfy
    Instagram -->|"fetches photos, HTTPS"| Tailscale
    Tailscale -->|"HTTP, a port for images alone"| Server

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef later fill:#4a148c,stroke:#ce93d8,color:#ffffff
    classDef outside fill:#424242,stroke:#bdbdbd,color:#ffffff
    class CullingPage,PostsPage,Server,Database,CullingState,KeyFile,BrowserStorage,Prepared built
    class Tailscale,Instagram,Ntfy later
    class User,Immich,Mistral,Pixelfed outside
```

Arrows: uses-relationship (client to supplier), labelled with the technology.

Colours: Green: built, at least in part. Purple: a later milestone. Grey: a person, or an outside system. The pale boxes only show where things run or are kept.

- Partly built: the Posts page and the database hold the Pixelfed account, the album with its photos, the groups with their titles and text, the Queue, the posting times, and the History.
- Each page keeps its own browser storage, since the browser keeps them apart by address.
- Culling and posting run in one process, with an Immich key each. The posting album is the only link between them.
- The key file stays outside the state folder, so a copy of the database alone gives no secrets away.
- The server has to be running at a posting time, so the computer has to be awake. Docker restarts it after a crash or a reboot.
- Only the port for images will face the internet. It looks up a temporary address, and does nothing else.
