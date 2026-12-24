import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, mergeSettings } from '../../src/shared/settings'
import { toSettings } from '../../src/renderer/lib/workspaceState'
import { createTab, WELCOME_TAB } from '../../src/renderer/features/editor/editorTabs'

describe('mergeSettings', () => {
  it('returns defaults for invalid input', () => {
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings('nope')).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings(42)).toEqual(DEFAULT_SETTINGS)
  })

  it('keeps valid fields and drops invalid ones', () => {
    expect(
      mergeSettings({ lastWorkspace: 'C:/p', openFiles: ['a.ts', 5, null], activeFile: 'a.ts' })
    ).toEqual({ lastWorkspace: 'C:/p', openFiles: ['a.ts'], activeFile: 'a.ts' })

    expect(mergeSettings({ lastWorkspace: 7, openFiles: 'x', activeFile: false })).toEqual(DEFAULT_SETTINGS)
  })
})

describe('toSettings', () => {
  it('collects workspace, file paths and active file', () => {
    const a = createTab('file:C:/p/a.ts', 'a.ts', 'x', 'C:/p/a.ts')
    const b = createTab('untitled-1', 'Untitled')
    const result = toSettings('C:/p', [a, b], 'file:C:/p/a.ts')
    expect(result).toEqual({ lastWorkspace: 'C:/p', openFiles: ['C:/p/a.ts'], activeFile: 'C:/p/a.ts' })
  })

  it('handles welcome tab and no workspace', () => {
    expect(toSettings(null, [WELCOME_TAB], WELCOME_TAB.id)).toEqual({
      lastWorkspace: null,
      openFiles: [],
      activeFile: null
    })
  })
})
