---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Mistral And Settings

## MistralSettings.buildFromEnv (Shared)

Test file: src/shared/mistral/tests/mistral-settings.test.ts. The three tests on Mistral in src/culling/server/tests/server-config.test.ts:57-79 move here, and one stays there, that the key is passed on.

```text
key absent or blank: gives null
model absent or blank: gives the key with the default model
model set: gives it
```

## MistralRequestSender.askForJson (Shared)

Test file: src/shared/mistral/tests/mistral-request-sender.test.ts

```text
text and a picture: posts a list with the text, then the image
```

## PostingSchema.migrate

Test file: src/posting/store/tests/posting-schema.test.ts. The tables gain setting, suggestion and suggested_text, and the version is 6. It gains VERSION_5.

```text
database at version 5
  post with a caption: its caption is typed, and it is not new
  post with one alt text and no caption: that alt text is typed, and the post is not new
  post with no text: has no row in either table
```

## SettingRepository.findValue, saveValue

Test file: src/posting/settings/tests/setting-repository.test.ts

```text
never saved: gives null
saved twice: gives the last value
```

## SuggestionSettings.read, saveIsOn

Test file: src/posting/settings/tests/suggestion-settings.test.ts

```text
with a key
  never saved: is on
  turned off: is off
without a key: is off, whatever was saved
```
