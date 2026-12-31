---
created: 2026-12-29
updated: 2026-12-29
---

# Signing In

## Sequence

```mermaid
sequenceDiagram
    participant Page as Posts page [Posting, new]
    participant Server as PostingServer [Posting, new]
    participant Connector as AccountConnector [Posting, new]
    participant Store as Repositories [Posting, new]
    participant Pixelfed as Pixelfed server [Pixelfed]

    alt Today
        Page->>Server: GET posts.cullgull.localhost
        Note over Server: PageServer answers in its place, with 403
    else New
        rect rgba(46, 160, 67, 0.35)
            Page->>Server: POST /api/sign-in
            Server->>Connector: start
            Connector->>Store: AppRepository.find
            Note over Connector: registers only when no app is stored, or the stored one is refused
            Connector->>Pixelfed: POST /api/v1/apps
            Pixelfed-->>Connector: client ID and secret
            Connector->>Store: AppRepository.save
            Connector->>Pixelfed: POST /oauth/token with a made-up code
        end
        alt Refused as a client
            rect rgba(46, 160, 67, 0.35)
                Pixelfed-->>Connector: invalid_client
                Server-->>Page: 409 with the held message
            end
        else Refused for the code only
            rect rgba(46, 160, 67, 0.35)
                Connector->>Store: SignInRepository.begin
                Connector->>Store: SignInRepository.saveApprovalUrl
                Server-->>Page: 204
                Page->>Server: GET /api/sign-in/approval
                Server-->>Page: 303 to the approval page
                Page->>Pixelfed: GET /oauth/authorize
                Pixelfed-->>Page: redirect to /pixelfed/callback
                Page->>Server: GET /pixelfed/callback
                Server->>Connector: finish
                Connector->>Store: SignInRepository.take
                Note over Connector: an unknown, spent or old state ends here
                Connector->>Pixelfed: POST /oauth/token
                Connector->>Pixelfed: GET /api/v1/accounts/verify_credentials
                Connector->>Pixelfed: GET /api/v2/instance and /api/v2.1/config
                Connector->>Store: AccountRepository.save
                Server-->>Page: 303 to /
            end
        end
    end
```

Green: calls the change adds.

AccountRepository.save (Posting, new) is the last step. Until it runs, the account connected before stays in place, so a sign-in that fails costs nothing.

## Requests In Detail

| Request              | Sends                                                                                                         |
|----------------------|---------------------------------------------------------------------------------------------------------------|
| POST /api/v1/apps    | client_name Cullgull, redirect_uris with the callback address, scopes "read write"                            |
| Test of the app      | POST /oauth/token: grant_type authorization_code, client_id, client_secret, redirect_uri, code cullgull-check |
| GET /oauth/authorize | client_id, redirect_uri, response_type code, scope "read write", state                                        |
| POST /oauth/token    | As the test, with the real code                                                                               |

- The callback address is http://, the Posts page's name, then /pixelfed/callback.
- Every request sends Accept: application/json and does not follow redirects. A redirect would carry a token to another address.
- Each has 30 seconds to answer.
- The test counts only invalid_client as a refusal. Any other 4xx answer means the server knows the app.
- The expiry day is the time of the answer plus its expires_in seconds.

## What The User Sees When It Fails

| Case                                        | Message                                                                                                                                        |
|---------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| Address is not a server name, or is http:// | Type your server's address, such as pixelfed.example.                                                                                          |
| No answer                                   | Could not reach {host}.                                                                                                                        |
| Answer is a redirect                        | {host} sends its visitors to {other host}. Try that address.                                                                                   |
| Answer is not Pixelfed's, or has no JSON    | {host} did not answer as a Pixelfed server does.                                                                                               |
| Registration refused                        | {host} refused Cullgull as an app. It said: {server's message}                                                                                 |
| App refused after a new registration        | {host} registered Cullgull, but does not let it sign anyone in yet. An administrator may have to approve it first. It said: {server's message} |
| User presses "Deny"                         | You did not approve access on {host}.                                                                                                          |
| Unknown, spent or old state                 | That sign-in was not started here, or took more than 10 minutes. Connect again.                                                                |
| Token, account or limits refused            | {host} did not finish the sign-in. It said: {server's message}                                                                                 |
| Key file missing                            | secrets/posting.key is missing. Run make start, then connect again.                                                                            |
| Key file is not 32 bytes                    | secrets/posting.key is damaged. Delete it, run make start, then connect again.                                                                 |

- A server's message is cut at 200 characters. React shows it as text, never as HTML.
- Failures of POST /api/sign-in come back in its answer. Failures of the callback are kept by SignInRepository (Posting, new) and shown on the page it redirects to, until the next sign-in starts.
- When the server sends no message, "It said" is left out.

## Which State The Account Is In

AccountStatusReader (Posting, new) decides, in this order:

| State      | When                                                | The page shows                                                                                               |
|------------|-----------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| none       | No account is stored                                | "Connect Pixelfed", "Type your server's address, then approve access there.", the box "Server" and "Connect" |
| unreadable | The key file is missing, or does not open the token | The account, "Cullgull can no longer read its access to this account.", and "Connect again"                  |
| expired    | The expiry time has passed                          | The account, "Access expired on {day}.", and "Connect again"                                                 |
| expiring   | It passes within 14 days                            | The account, "Access expires on {day}. Connect again before then.", and "Connect again"                      |
| connected  | Otherwise                                           | The account, "Access expires on {day}", and "Connect another account"                                        |

The page is titled "Cullgull Posts". The account reads "{username} on {host}".

"Connect again" starts a sign-in on the stored server at once. "Connect another account" opens the address box, with a "Cancel" beside "Connect". While a sign-in starts, "Connect" reads "Connecting" and is disabled.
