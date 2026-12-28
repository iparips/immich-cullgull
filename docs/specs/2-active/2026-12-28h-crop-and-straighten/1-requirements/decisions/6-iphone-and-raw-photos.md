---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: iPhone And Raw Photos

## D5: What happens when Immich can only supply a small version of the photo being levelled? [resolved 2026-12-28]

### Decision

Option 1, the recommendation, taken by the user: refuse, and say which Immich setting to switch on.

The user added on 2026-12-28, passed on by another session, that the page names the setting only when it meets a photo it cannot get the full version of:

- Nothing is checked or said up front: not when the page starts, not when an album opens, and not for a photo that is fine.
- A HEIC or raw photo that has a full-size picture is levelled with no mention of the setting.
- A crop stored as an edit in Immich is not affected.

### Problem

For an iPhone photo named IMG_0002.HEIC, this page asks Immich for the full-size picture. Immich makes one only when an administrator has switched on its full-size image setting, which is off to begin with. Otherwise it sends its preview, 1440 pixels in size by default, without saying so. Raw camera files do the same. JPEG, PNG and WebP photos are not affected.

Scenario: that setting is off, and the user levels IMG_0002.HEIC, a 12-megapixel photo.

### Option 1: Refuse, And Say Which Setting To Switch On

The page does not save. It says that Immich has no full-size picture of this photo, and names the setting.

Pros
- A sharp photo is never replaced by a small one.

Cons
- HEIC and raw photos cannot be levelled until the setting is on and Immich has made the pictures, which take storage.

### Option 2: Read The Original File On This Page's Server

The page downloads IMG_0002.HEIC itself and levels it at full size.

Pros
- It works whatever Immich's settings are.

Cons
- It needs one more library to read HEIC, untried here. Raw files would need another, so those would still be refused.

### Option 3: Save The Small Version

IMG_0002-cropped.jpg takes the original's place in the albums, at preview size.

Pros
- Nothing to set up, and nothing is refused.

Cons
- The albums end up with a visibly less sharp photo.

### Recommendation

Option 1: it is the least to build and never loses detail. Option 2 is better if most of the photos are HEIC and the setting is to stay off.
