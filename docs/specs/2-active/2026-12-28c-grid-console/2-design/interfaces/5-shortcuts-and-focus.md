---
created: 2026-12-28
updated: 2026-12-28
---

# Shortcut And Focus Interfaces

All under src/page/hooks. use-shortcuts.ts, cull-shortcuts.ts and zoom-shortcuts.ts move to a new folder, shortcuts, since src/page/hooks is at its limit of 10 files.

## Shortcuts

```typescript
// shortcuts/shortcut.ts
/** One line of the shortcuts pane, and what each of its keys does. */
export class Shortcut { // new
  constructor(
    readonly label: string,
    /** Keyed by the key's name, such as 'p' or 'Shift+D'. */
    readonly actions: Readonly<Record<string, () => void>>,
  ) {}
  /** Null when no shortcut has the key. */
  static findAction(shortcuts: readonly Shortcut[], keyName: string): (() => void) | null {}
}

// shortcuts/key-names.ts
export class KeyNames { // new
  /** As the pane shows them, such as '← →' or 'Shift+D'. */
  static describe(shortcut: Shortcut): string {}
}

// shortcuts/use-shortcuts.ts, moved
export interface ShortcutsPaneState { // new
  shortcuts: readonly Shortcut[]
  isOpen: boolean
  toggle: () => void
}
export function useShortcuts(shortcuts: readonly Shortcut[]): ShortcutsPaneState {} // took a record, returned nothing

// shortcuts/cull-shortcuts.ts and shortcuts/zoom-shortcuts.ts, moved
interface CullLabels { cull: string; takeOff: string } // new, the words for X and for U
class CullShortcuts { static build(session: CullSession, photoIds: readonly string[], labels: CullLabels): Shortcut[] {} } // gains labels, returned a record
class ZoomShortcuts { static build(controls: ViewportControls): Shortcut[] {} } // returned a record

// use-blur-on-click.ts
export function useBlurOnClick(): void {} // new, called by AlbumScreen
```

GridActions.buildShortcuts and PhotoActions.buildShortcuts each pass their own CullLabels, with the words of their column in [the README's table](../7-readme-text.md).

The type Shortcuts goes. The buildShortcuts methods of GridActions, PhotoActions and CompareActions return Shortcut[]. useAlbumGrid, usePhotoView and useCompareView call useShortcuts, and each returns its ShortcutsPaneState as pane.

## The List Of Photos

```typescript
// use-photo-list.ts
interface PhotoListPorts { // new
  /** The first photo with the focus. The first listed when null. */
  initialId: string | null
  /** Takes the focus whenever it changes, but not at the start. */
  startId: string | null
  /** By place in the list. Counts the first row's cells when left out. */
  findInNextRowFn?: (list: HTMLElement, index: number, direction: -1 | 1) => number
}
export function usePhotoList(photoIds: readonly string[], ports: PhotoListPorts) {} // took startId alone
```

- arrowShortcuts becomes one Shortcut in an array.
- With nothing listed, the up and down arrows do nothing and findInNextRowFn is not called.
- useCompareView passes null for both IDs.
