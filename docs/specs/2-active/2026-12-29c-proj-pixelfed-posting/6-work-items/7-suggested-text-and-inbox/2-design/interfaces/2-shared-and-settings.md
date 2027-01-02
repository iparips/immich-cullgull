---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Mistral And Settings

## src/shared/mistral (Shared)

```typescript
export type QuestionContent = { text: string } | { imageUrl: string } | { text: string; imageUrl: string }
export class JsonQuestion { // json-question.ts
  constructor(
    readonly instructions: string,
    readonly content: QuestionContent, // gains the last form
    readonly schemaName: string,
    readonly schema: object,
  ) {}
}
export class MistralSettings { // mistral-settings.ts
  constructor(readonly apiKey: string, readonly model: string) {}
  /** From MISTRAL_API_KEY and MISTRAL_MODEL. Null without a key. */
  static buildFromEnv(env: Env): MistralSettings | null {} // new
}
```

- MistralRequestSender.askForJson (Shared) keeps its signature. For text with a picture, the content is a list: {type: 'text', text}, then {type: 'image_url', image_url}. The two forms of today stay as they are sent.
- QuestionContent is not exported from the index until something outside needs it.
- MistralSettings.buildFromEnv takes over the body and the default model of ServerConfig.readMistral (Culling), which goes. ServerConfig.buildFromEnv (Culling) calls it.

## src/posting/server/posting-config.ts

```typescript
export class PostingConfig {
  constructor(
    readonly immichUrl: string,
    readonly immichApiKey: string,
    readonly host: string,
    readonly mistral: MistralSettings | null, // new
  ) {}
}
```

Built in PostingConfig.buildFromEnv, with MistralSettings.buildFromEnv (Shared), and in posting-server-factory.test.ts:59, with null.

## src/posting/settings

```typescript
export class SettingRepository { // setting-repository.ts
  constructor(database: SqlDatabase) {}
  /** Null when it was never saved. */
  findValue(name: string): string | null {}
  saveValue(name: string, value: string): void {}
}
export class SuggestionSettings { // suggestion-settings.ts
  constructor(settings: SettingRepository, hasKey: boolean) {}
  /** On until it is turned off, and never on without a key. */
  read(): MistralView {}
  saveIsOn(isOn: boolean): void {}
}
```

```typescript
// src/posting/wire/models/mistral-view.ts
export interface MistralView {
  hasKey: boolean
  /** Whether it writes for new groups without being asked. */
  isOn: boolean
}
```

The setting is named suggests-for-new-groups, and holds yes or no.
