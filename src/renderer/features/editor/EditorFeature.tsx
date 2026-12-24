import React from 'react'
import { EditorWorkspace } from './EditorWorkspace'
import { createTab, WELCOME_TAB, type EditorTab } from './editorTabs'

export function EditorFeature() {
  const [tabs, setTabs] = React.useState<EditorTab[]>([WELCOME_TAB])
  const [activeId, setActiveId] = React.useState<string | null>(WELCOME_TAB.id)
  const [dirtyIds, setDirtyIds] = React.useState<string[]>([])

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0] ?? null

  const onChange = (value: string) => {
    if (!activeTab) return
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? { ...t, content: value } : t)))
    if (value !== activeTab.saved) {
      setDirtyIds((prev) => (prev.includes(activeTab.id) ? prev : [...prev, activeTab.id]))
    } else {
      setDirtyIds((prev) => prev.filter((id) => id !== activeTab.id))
    }
  }

  const onNewTab = () => {
    const id = `untitled-${Date.now()}`
    setTabs((prev) => [...prev, createTab(id, 'Untitled')])
    setActiveId(id)
  }

  const onCloseTab = (id: string) => {
    const tab = tabs.find((t) => t.id === id)
    if (tab && dirtyIds.includes(id) && !window.confirm(`Discard unsaved changes to ${tab.name}?`)) return
    const remaining = tabs.filter((t) => t.id !== id)
    const next = remaining.length > 0 ? remaining : [WELCOME_TAB]
    setTabs(next)
    setActiveId((current) => (current === id ? next[next.length - 1]?.id ?? null : current))
    setDirtyIds((prev) => prev.filter((d) => d !== id))
  }

  return (
    <EditorWorkspace
      tabs={tabs}
      activeId={activeId}
      dirtyIds={dirtyIds}
      onSelectTab={setActiveId}
      onCloseTab={onCloseTab}
      onNewTab={onNewTab}
      onChange={onChange}
    />
  )
}
