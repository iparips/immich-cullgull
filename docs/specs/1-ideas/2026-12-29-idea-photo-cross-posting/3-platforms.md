---
created: 2026-12-29
updated: 2026-12-31
---

# Platforms

Checked on 29 December 2026.

## 5. Platform Capabilities

### Pixelfed

| Claim                                              | Finding                                                                                        | Source                    |
|----------------------------------------------------|------------------------------------------------------------------------------------------------|---------------------------|
| Mastodon-compatible, OAuth per server, write scope | Confirmed                                                                                      | [Authentication][pf-auth] |
| Upload media, then create a status with its IDs    | Confirmed                                                                                      | [Statuses][pf-status]     |
| Token life                                         | The documented example lasts 365 days, with a refresh token. Servers can change it             | [Authentication][pf-auth] |
| Default limits: 4 photos, 500 characters, 15 MB    | Confirmed in v0.15.2 source. The instance endpoint reports your server's values, so read them  | [Config][pf-config]       |
| Idempotency-Key header prevents a repeated status  | Confirmed in source, remembered for about an hour. Whether your server runs this is unverified | [Source][pf-source]       |

### Instagram

| Claim                               | Finding                                                                                       | Source                   |
|-------------------------------------|-----------------------------------------------------------------------------------------------|--------------------------|
| Creator accounts can publish        | Confirmed. An app serving only your own account needs Standard Access, without App Review     | [Overview][ig-overview]  |
| Create a container, then publish it | Confirmed. An unpublished container expires after 24 hours                                    | [Publishing][ig-publish] |
| JPEG only                           | Confirmed. Maximum 8 MB, 4:5 to 1.91:1, 1440 px wide                                          | [Media][ig-media]        |
| Images need a public URL            | Confirmed. Meta fetches the image from it                                                     | [Publishing][ig-publish] |
| Carousels stop at 10                | Wrong: the limit is 20. All images are cropped to match the first                             | [Publishing][ig-publish] |
| Daily cap of 50 or 100              | Unresolved: Meta's guide states both, and its endpoint reference says 50. Read the live quota | [Limit][ig-limit]        |
| Text limits                         | Caption 2,200 characters and 30 hashtags. Alt text 1,000 characters                           | [Media][ig-media]        |
| Token life                          | 60 days, refreshable after 24 hours. An expired token cannot be refreshed                     | [Login][ig-login]        |

### Facebook, Immich, Mistral and Tailscale

| Claim                                      | Finding                                                                                                                  | Source                                  |
|--------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| No API posts to a personal timeline        | Confirmed: Meta withdrew the publish_actions permission and points to the Share dialog                                   | [Announcement][fb-perm]                 |
| Accounts Center shares API posts           | Unverified: no Meta source found either way. See the manual test below                                                   | [Sharing help][ig-share]                |
| Lightroom keywords become Immich tags      | Confirmed in v4.0.1 source: keyword lisbon-trams under cullgull becomes cullgull/lisbon-trams, and so on for deeper ones | [Source][im-source], [sidecars][im-xmp] |
| Mistral reads images without a public URL  | Confirmed: images can be sent inside the request                                                                         | [Vision][mi-vision]                     |
| Mistral does not train on API data         | Depends on the plan: Scale is opted out by default, Experiment needs a manual opt-out                                    | [Opt-out][mi-optout]                    |
| The images can be made public on their own | Confirmed: Tailscale Funnel can publish one port, on 443, 8443 or 10000                                                  | [Funnel][ts-funnel]                     |

## 10. Account and App Setup

### Pixelfed Setup

1. Enter the server address on the Posts page. The publisher registers itself.
2. Approve the read and write scopes.

### Instagram Setup

1. Switch the account to a Creator account.
2. Create a Meta app and add Instagram API with Instagram Login.
3. Give your Instagram account a role on the app.
4. Add the Posts page's HTTPS callback address as an OAuth redirect URI.
5. Connect, granting instagram_business_basic and instagram_business_content_publish.

### Immich, Mistral and Tailscale Setup

1. Turn on tags in Immich's account settings, and create the source album.
2. Create a separate Immich API key with album.read, asset.read, asset.view, asset.download, asset.update, tag.read, tag.create and tag.asset. Leave out asset.delete.
3. Check the Mistral plan's training setting.
4. Create a Tailscale auth key for the publisher, and allow its machine to use Funnel.
5. Install Tailscale on the computer, to reach the Posts page.

### Manual Test: Facebook Sharing

1. In Accounts Center, turn on automatic sharing of Instagram posts to your Facebook profile.
2. Post one photo by hand in the Instagram app. Confirm it reaches Facebook, which proves the setting works.
3. Publish one photo through the publisher.
4. Check Facebook after 5 minutes, 1 hour and 24 hours, then record the result here.

[pf-auth]: https://developers.pixelfed.org/api/authentication
[pf-status]: https://developers.pixelfed.org/api/statuses
[pf-config]: https://github.com/pixelfed/pixelfed/blob/v0.15.2/config/pixelfed.php
[pf-source]: https://github.com/pixelfed/pixelfed/blob/dev/app/Http/Controllers/Api/ApiV1Controller.php
[ig-overview]: https://developers.facebook.com/documentation/instagram-platform/overview
[ig-publish]: https://developers.facebook.com/documentation/instagram-platform/content-publishing
[ig-media]: https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media
[ig-limit]: https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit
[ig-login]: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login
[ig-share]: https://help.instagram.com/797182937605779
[fb-perm]: https://developers.facebook.com/blog/post/2018/07/31/platform-update-publish-permission/
[im-source]: https://github.com/immich-app/immich/blob/v4.0.1/server/src/services/metadata.service.ts
[im-xmp]: https://docs.immich.app/features/xmp-sidecars
[mi-vision]: https://docs.mistral.ai/inference/conversations/vision
[mi-optout]: https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training
[ts-funnel]: https://tailscale.com/kb/1223/funnel
