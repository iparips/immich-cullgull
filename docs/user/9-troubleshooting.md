# Troubleshooting

## A Slow Page or a Crashed Tab

Full-size photos take a lot of memory. Most groups need little, but the largest tested, about 60 photos, used about 3 GB once open and 6.5 GB when zoomed right in.

If the page is slow or its tab crashes, lower FULL_SIZE_MEMORY_GB in .env from its default of 1.6 and start the page again. That setting covers the opened photos alone, so the tab uses more than the number you set. Photos in large groups then open less sharply, and say "Reduced detail". Culling or taking out some of them sharpens the rest.

## A Photo That Does Not Load

A photo that fails to load is tried once more. If that fails too, press "Try again" under it, or reload the page.

## A Photo That Cannot Be Levelled

Levelling a HEIC or raw photo needs Immich's own full-size picture of it. If the page says there is none, switch on "Enable full-size image generation" in Immich, under Administration, Settings, Image Settings. Then open the photo there and choose "Refresh thumbnails".

## A Missing Permission

A message naming 403, or saying the API key lacks something, means the key is missing a permission. For archiving and favourites, that is asset.update. The full list is in the [README](../../README.md#api-key-permissions).

## Fewer Photos Than the Album's Count

Archived photos stay in their albums in Immich, but this page never shows them. A filter may also be hiding some: Metadata, beside the grid, gives the total and the number showing.

## Culls From an Earlier Version

Earlier versions named the cull tag "cull". Until you rename it, photos you culled then show no mark, and "Delete the culled" leaves them alone. Rename it before you cull anything here:

1. In Immich, open Tags. If the sidebar has no Tags, switch on Tags and its Sidebar option under Account Settings, Features.
2. Choose "cull" and press "Edit tag".
3. Name it "to-be-deleted".

## Starting Again

The page skips photos you have already looked at when it auto groups. Delete state/looked-at.txt to have every unpicked photo, and every favourite, offered again.
