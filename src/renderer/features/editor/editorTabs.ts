export interface EditorTab {
  id: string
  name: string
  path: string | null
  content: string
  saved: string
}

export function createTab(id: string, name: string, content = '', filePath: string | null = null): EditorTab {
  return { id, name, path: filePath, content, saved: content }
}

export const WELCOME_TAB: EditorTab = createTab('welcome', 'Welcome', '# Welcome\n\nOpen a folder and select a file to start editing.')

export function languageFor(name: string): string {
  if (/\.tsx?$/.test(name)) return 'typescript'
  if (/\.jsx?$/.test(name)) return 'javascript'
  if (/\.json$/.test(name)) return 'json'
  if (/\.css$/.test(name)) return 'css'
  if (/\.html?$/.test(name)) return 'html'
  if (/\.md$/.test(name)) return 'markdown'
  return 'plaintext'
}

export function upsertFileTab(
  tabs: EditorTab[],
  file: { path: string; name: string; content: string }
): { tabs: EditorTab[]; activeId: string } {
  const existing = tabs.find((t) => t.path === file.path)
  if (existing) {
    return { tabs, activeId: existing.id }
  }
  const tab = createTab(`file:${file.path}`, file.name, file.content, file.path)
  const base = tabs.length === 1 && tabs[0].id === 'welcome' ? [] : tabs
  return { tabs: [...base, tab], activeId: tab.id }
}
