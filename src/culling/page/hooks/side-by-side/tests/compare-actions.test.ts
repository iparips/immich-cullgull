import { describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { Shortcut } from '../../../../../shared/keyboard'
import { CompareActions } from '../compare-actions'
import { GroupComparison } from '../group-comparison'

describe('CompareActions', () => {
  it.each([
    ['+', 'zoomBy', [1.5]],
    ['=', 'zoomBy', [1.5]],
    ['-', 'zoomBy', [1 / 1.5]],
    ['0', 'reset', []],
    ['Shift+ArrowLeft', 'moveBy', [120, 0]],
    ['Shift+ArrowRight', 'moveBy', [-120, 0]],
    ['Shift+ArrowUp', 'moveBy', [0, 120]],
    ['Shift+ArrowDown', 'moveBy', [0, -120]],
  ] as const)('maps %s to %s with %j', (key, control, args) => {
    const controls = { zoomBy: vi.fn(), moveBy: vi.fn(), reset: vi.fn() }
    const session = aCullSession()
    const actions = new CompareActions(
      session,
      new GroupComparison(session, aGroup(), vi.fn()),
      controls,
      vi.fn(),
    )

    Shortcut.findAction(actions.buildShortcuts(null), key)?.()

    expect(controls[control].mock.calls).toEqual([args])
  })
})
