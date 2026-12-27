import { describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { CompareActions } from '../compare-actions'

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
    const actions = new CompareActions(aCullSession(), aGroup(), controls, vi.fn())

    actions.buildShortcuts(null)[key]()

    expect(controls[control].mock.calls).toEqual([args])
  })
})
