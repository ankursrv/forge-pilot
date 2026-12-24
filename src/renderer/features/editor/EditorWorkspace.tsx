import React from 'react'
import { MonacoEditor } from './MonacoEditor'
import { languageFor, type EditorTab } from './editorTabs'

type Props = {
  tabs: EditorTab[]
  activeId: string | null
  dirtyIds: string[]
  onSelectTab: (id: string) => void
  onCloseTab: (id: string) => void
  onNewTab: () => void
  onChange: (value: string) => void
}

export function EditorWorkspace({
  tabs,
  activeId,
  dirtyIds,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onChange
}: Props) {
  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0] ?? null

  return (
    <div className="editor-workspace">
      <header className="toolbar">
        <button className="toolbar-button" onClick={onNewTab} title="New File (Ctrl+N)">
          + New
        </button>
        <span className="toolbar-title">ForgePilot Editor</span>
        {activeTab?.path ? <span className="toolbar-path" title={activeTab.path}>{activeTab.path}</span> : null}
      </header>
      <div className="editor-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeId === tab.id ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
            title={tab.path ?? tab.name}
          >
            {tab.name}
            {dirtyIds.includes(tab.id) ? ' •' : ''}
            <span
              className="tab-close"
              title="Close"
              onClick={(e) => {
                e.stopPropagation()
                onCloseTab(tab.id)
              }}
            >
              ×
            </span>
          </button>
        ))}
      </div>
      <div className="editor-editor">
        {activeTab ? (
          <MonacoEditor
            value={activeTab.content}
            onChange={onChange}
            language={languageFor(activeTab.name)}
            theme="vs-dark"
          />
        ) : (
          <div className="monaco-editor monaco-editor-empty">No file open</div>
        )}
      </div>
    </div>
  )
}
