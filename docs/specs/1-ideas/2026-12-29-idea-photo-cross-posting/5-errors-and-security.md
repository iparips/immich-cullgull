---
created: 2026-12-29
updated: 2027-01-01
---

# Errors and Security

## 8. Error Handling, Retries and Duplicate Prevention

### Retries

| Failure                                   | Response                                                                               |
|-------------------------------------------|----------------------------------------------------------------------------------------|
| Network error, rate limit or server error | Retry after 5 minutes, 30 minutes and 2 hours, then mark failed and send a phone alert |
| Expired or revoked token                  | Stop, and ask to reconnect                                                             |
| Rejected content                          | Mark failed with the platform's message. No automatic retry                            |
| Mistral unavailable                       | Retry hourly. The post stays waiting, so nothing goes out without a caption            |
| Immich unavailable                        | Skip the check, and try again in 15 minutes                                            |

### Preventing Duplicates

- Save each remote ID as soon as it arrives, and set the delivery to publishing before the final call.
- A lost response to the final call makes the delivery unknown, never failed. A restart mid-publish does the same.
- Resolve every unknown delivery before trying again:

| Platform  | How to resolve                                                                                                                              |
|-----------|---------------------------------------------------------------------------------------------------------------------------------------------|
| Pixelfed  | Look for the saved media IDs in the account's recent posts. If absent, resend with the same Idempotency-Key                                 |
| Instagram | Read the saved container's status. PUBLISHED: find the post's link. FINISHED: publish the same container. EXPIRED or ERROR: start a new one |

- If the check itself is inconclusive, stop and ask. A missed post is better than a duplicate.

## 9. Security and Privacy

### Access

- This tool adds no public route to Immich and never uses a public Immich address. The key never reaches a browser or a log.
- Until the Instagram milestone brings Tailscale, the Posts page answers only on the computer and has no login. The next two points hold from then on.
- The Posts page is reachable only over Tailscale. The publisher also checks the [identity header](https://tailscale.com/kb/1312/serve) Serve adds, and accepts only your account.
- The Posts and image ports listen on 127.0.0.1 inside the container, so only Tailscale reaches them and nothing can forge that header.
- Changes require a same-origin request, and OAuth uses a state value.

### Tokens

- Encrypted with AES-256-GCM. The key is a Docker secret file, kept outside the data folder and its backups.
- Logs record IDs and error codes only, never headers, tokens or image addresses.

### Public Images

- Only prepared copies of photos in a post being sent to Instagram get an address. Pixelfed uploads need none.
- Each address holds a 256-bit random token. Any other path returns 404.
- Addresses are removed once publishing succeeds or fails, and after 1 hour at the latest. A retry makes new ones.
- Responses say no-store, so no cache keeps a copy after removal.

### Metadata Policy

| Metadata                                                       | Action                                 |
|----------------------------------------------------------------|----------------------------------------|
| GPS and place names                                            | Remove                                 |
| Capture date and time                                          | Remove                                 |
| Camera and lens model, aperture, shutter, ISO, focal length    | Keep                                   |
| Camera and lens serial numbers, owner name                     | Remove                                 |
| Keywords, people, ratings, captions and Lightroom edit history | Remove                                 |
| Embedded thumbnails                                            | Remove                                 |
| Orientation                                                    | Apply to the pixels, then remove       |
| Colour profile                                                 | Convert to sRGB, and keep that profile |
| Copyright notice                                               | Not sent, as Immich does not report it |

Mistral receives the same stripped images, along with the descriptions.
