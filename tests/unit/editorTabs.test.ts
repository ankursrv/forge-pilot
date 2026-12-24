import { describe, expect, it } from 'vitest'
import { createTab, languageFor, upsertFileTab, WELCOME_TAB } from '../../src/renderer/features/editor/editorTabs'

describe('editorTabs', () => {
  it('creates a tab with saved content matching initial content', () => {
    const tab = createTab('t1', 'main.ts', 'const x = 1', 'C:/proj/main.ts')
    expect(tab).toEqual({
      id: 't1',
      name: 'main.ts',
      path: 'C:/proj/main.ts',
      content: 'const x = 1',
      saved: 'const x = 1'
    })
  })

  it('detects language from filename', () => {
    expect(languageFor('main.ts')).toBe('typescript')
    expect(languageFor('App.tsx')).toBe('typescript')
    expect(languageFor('index.js')).toBe('javascript')
    expect(languageFor('config.json')).toBe('json')
    expect(languageFor('styles.css')).toBe('css')
    expect(languageFor('index.html')).toBe('html')
    expect(languageFor('README.md')).toBe('markdown')
    expect(languageFor('notes.txt')).toBe('plaintext')
  })

  it('exposes a welcome tab', () => {
    expect(WELCOME_TAB.id).toBe('welcome')
    expect(WELCOME_TAB.name).toBe('Welcome')
    expect(WELCOME_TAB.path).toBeNull()
  })

  it('upserts a file tab and replaces welcome tab', () => {
    const res = upsertFileTab([WELCOME_TAB], { path: 'C:/proj/a.ts', name: 'a.ts', content: 'hi' })
    expect(res.activeId).toBe('file:C:/proj/a.ts')
    expect(res.tabs).toHaveLength(1)
    expect(res.tabs[0].path).toBe('C:/proj/a.ts')
    expect(res.tabs[0].content).toBe('hi')
  })

  it('does not duplicate an already-open file tab', () => {
    const first = upsertFileTab([WELCOME_TAB], { path: 'C:/proj/a.ts', name: 'a.ts', content: 'hi' })
    const second = upsertFileTab(first.tabs, { path: 'C:/proj/a.ts', name: 'a.ts', content: 'changed' })
    expect(second.tabs).toHaveLength(1)
    expect(second.activeId).toBe('file:C:/proj/a.ts')
    expect(second.tabs[0].content).toBe('hi')
  })
})
