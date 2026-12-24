import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EditorWorkspace } from './features/editor/EditorWorkspace'
import { createTab, upsertFileTab, WELCOME_TAB, type EditorTab } from './features/editor/editorTabs'
import { CommandPalette, type Command } from './components/CommandPalette'
import { toSettings } from './lib/workspaceState'
import type { FileNode, SearchResult } from '../shared/types'

type AppInfo = { version: string; platform: string; channel: string }

function FileTree({
  nodes,
  onOpenFile,
  onRename,
  onDelete
}: {
  nodes: FileNode[]
  onOpenFile: (node: FileNode) => void
  onRename: (node: FileNode) => void
  onDelete: (node: FileNode) => void
}) {
  return (
    <ul className="file-tree">
      {nodes.map((node) => (
        <li key={node.path}>
          {node.type === 'dir' ? (
            <details className="tree-dir">
              <summary className="tree-item tree-dir-label">{node.name}</summary>
              {node.children && node.children.length > 0 ? (
                <FileTree nodes={node.children} onOpenFile={onOpenFile} onRename={onRename} onDelete={onDelete} />
              ) : null}
            </details>
          ) : (
            <div className="tree-file-row">
              <button className="tree-item tree-file" onClick={() => onOpenFile(node)} title={node.path}>
                {node.name}
              </button>
              <button className="tree-action" title="Rename" onClick={() => onRename(node)}>R</button>
              <button className="tree-action" title="Delete" onClick={() => onDelete(node)}>D</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function App() {
  const [info, setInfo] = useState<AppInfo>({ version: '...', platform: '...', channel: '...' })
  const [workspaceRoot, setWorkspaceRoot] = useState<string | null>(null)
  const [tree, setTree] = useState<FileNode[]>([])
  const [tabs, setTabs] = useState<EditorTab[]>([WELCOME_TAB])
  const [activeId, setActiveId] = useState<string | null>(WELCOME_TAB.id)
  const [dirtyIds, setDirtyIds] = useState<string[]>([])
  const [status, setStatus] = useState('Ready')
  const [activePanel, setActivePanel] = useState<'Explorer' | 'Search'>('Explorer')
  const [searchQuery, setSearchQuery] = useState('')
  const [replaceQuery, setReplaceQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const restoredRef = useRef(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [version, platform, channel] = await Promise.all([
          window.forgepilot.getVersion(),
          window.forgepilot.getPlatform(),
          window.forgepilot.getChannel()
        ])
        setInfo({ version, platform, channel })
      } catch {
        // Running outside Electron or preload failed; keep defaults visible.
      }
    }
    load()
  }, [])

  const activeTab = useMemo(() => tabs.find((t) => t.id === activeId) ?? tabs[0] ?? null, [tabs, activeId])

  const refreshTree = useCallback(async () => {
    try {
      const nodes = await window.forgepilot.readTree()
      setTree(nodes)
    } catch {
      // ignore
    }
  }, [])

  const handleOpenFolder = useCallback(async () => {
    try {
      const selected = await window.forgepilot.openFolder()
      if (!selected) return
      setWorkspaceRoot(selected)
      const nodes = await window.forgepilot.readTree()
      setTree(nodes)
      setStatus(`Opened ${selected}`)
    } catch (err) {
      setStatus(`Open folder failed: ${String(err)}`)
    }
  }, [])

  const handleOpenFile = useCallback(async (node: FileNode) => {
    if (node.type !== 'file') return
    try {
      const content = await window.forgepilot.readFile(node.path)
      const next = upsertFileTab(tabs, { path: node.path, name: node.name, content })
      setTabs(next.tabs)
      setActiveId(next.activeId)
      setStatus(`Opened ${node.name}`)
    } catch (err) {
      setStatus(`Open file failed: ${String(err)}`)
    }
  }, [tabs])

  // Restore last workspace and open files on startup.
  useEffect(() => {
    const restore = async () => {
      try {
        const settings = await window.forgepilot.getSettings()
        if (settings.lastWorkspace) {
          const root = await window.forgepilot.setWorkspaceRoot(settings.lastWorkspace)
          if (root) {
            setWorkspaceRoot(root)
            setTree(await window.forgepilot.readTree())
          }
        }
        let nextTabs: EditorTab[] = [WELCOME_TAB]
        let nextActive: string | null = null
        for (const filePath of settings.openFiles) {
          try {
            const content = await window.forgepilot.readFile(filePath)
            const name = filePath.split(/[/\\]/).pop() || filePath
            const res = upsertFileTab(nextTabs, { path: filePath, name, content })
            nextTabs = res.tabs
            if (settings.activeFile === filePath) nextActive = res.activeId
          } catch {
            // File may have been removed since last session; skip it.
          }
        }
        if (nextTabs.length > 0) {
          setTabs(nextTabs)
          setActiveId(nextActive ?? nextTabs[nextTabs.length - 1].id)
        }
        if (settings.lastWorkspace) setStatus('Restored last workspace')
      } catch {
        // Ignore restore failures; start fresh.
      } finally {
        restoredRef.current = true
      }
    }
    void restore()
  }, [])

  // Persist workspace + open file paths (not content) when they change.
  const openPathsKey = tabs.filter((t) => t.path).map((t) => t.path).join('|')
  useEffect(() => {
    if (!restoredRef.current) return
    const next = toSettings(workspaceRoot, tabs, activeId)
    void window.forgepilot.setSettings(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceRoot, activeId, openPathsKey])

  // Auto-refresh the explorer when the workspace changes on disk (debounced).
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const unsubscribe = window.forgepilot.onWorkspaceChanged(() => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        void refreshTree()
      }, 300)
    })
    return () => {
      unsubscribe()
      if (timer) clearTimeout(timer)
    }
  }, [refreshTree])

  const handleChange = useCallback((value: string) => {
    if (!activeTab) return
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? { ...t, content: value } : t)))
    if (value !== activeTab.saved) {
      setDirtyIds((prev) => (prev.includes(activeTab.id) ? prev : [...prev, activeTab.id]))
    } else {
      setDirtyIds((prev) => prev.filter((id) => id !== activeTab.id))
    }
  }, [activeTab])

  const newTab = useCallback(() => {
    const id = `untitled-${Date.now()}`
    const tab = createTab(id, 'Untitled')
    setTabs((prev) => [...prev, tab])
    setActiveId(id)
  }, [])

  const closeTab = useCallback((id: string) => {
    setTabs((prev) => {
      const tab = prev.find((t) => t.id === id)
      if (tab && dirtyIds.includes(id) && !window.confirm(`Discard unsaved changes to ${tab.name}?`)) {
        return prev
      }
      const remaining = prev.filter((t) => t.id !== id)
      const next = remaining.length > 0 ? remaining : [WELCOME_TAB]
      setActiveId((current) => (current === id ? next[next.length - 1]?.id ?? null : current))
      return next
    })
    setDirtyIds((prev) => prev.filter((d) => d !== id))
  }, [dirtyIds])

  const saveActive = useCallback(async () => {
    if (!activeTab) return
    if (!activeTab.path) {
      try {
        const target = await window.forgepilot.saveFileAs(activeTab.name || 'untitled.txt', activeTab.content)
        if (!target) return
        const name = target.split(/[/\\]/).pop() || activeTab.name
        setTabs((prev) =>
          prev.map((t) => (t.id === activeTab.id ? { ...t, path: target, name, saved: t.content } : t))
        )
        setDirtyIds((prev) => prev.filter((id) => id !== activeTab.id))
        setStatus(`Saved ${name}`)
        await refreshTree()
      } catch (err) {
        setStatus(`Save As failed: ${String(err)}`)
      }
      return
    }
    try {
      await window.forgepilot.writeFile(activeTab.path, activeTab.content)
      setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? { ...t, saved: t.content } : t)))
      setDirtyIds((prev) => prev.filter((id) => id !== activeTab.id))
      setStatus(`Saved ${activeTab.name}`)
      await refreshTree()
    } catch (err) {
      setStatus(`Save failed: ${String(err)}`)
    }
  }, [activeTab, refreshTree])

  const handleNewFile = useCallback(async () => {
    if (!workspaceRoot) {
      newTab()
      return
    }
    const name = window.prompt('New file name (relative to workspace root):', 'new-file.ts')
    if (!name) return
    try {
      const filePath = await window.forgepilot.createFile(name)
      const content = await window.forgepilot.readFile(filePath)
      const fileName = filePath.split(/[/\\]/).pop() || name
      const next = upsertFileTab(tabs, { path: filePath, name: fileName, content })
      setTabs(next.tabs)
      setActiveId(next.activeId)
      setStatus(`Created ${fileName}`)
      await refreshTree()
    } catch (err) {
      setStatus(`Create file failed: ${String(err)}`)
    }
  }, [workspaceRoot, newTab, tabs, refreshTree])

  const handleRename = useCallback(async (node: FileNode) => {
    const nextName = window.prompt('Rename to:', node.name)
    if (!nextName || nextName === node.name) return
    try {
      const newPath = await window.forgepilot.renamePath(node.path, nextName)
      const newName = newPath.split(/[/\\]/).pop() || nextName
      setTabs((prev) => prev.map((t) => (t.path === node.path ? { ...t, path: newPath, name: newName, id: `file:${newPath}` } : t)))
      setActiveId((prev) => (prev === `file:${node.path}` ? `file:${newPath}` : prev))
      setStatus(`Renamed to ${newName}`)
      await refreshTree()
    } catch (err) {
      setStatus(`Rename failed: ${String(err)}`)
    }
  }, [refreshTree])

  const handleDelete = useCallback(async (node: FileNode) => {
    if (!window.confirm(`Delete ${node.name}?`)) return
    try {
      await window.forgepilot.deletePath(node.path)
      setTabs((prev) => {
        const remaining = prev.filter((t) => t.path !== node.path)
        const next = remaining.length > 0 ? remaining : [WELCOME_TAB]
        setActiveId((current) => (current === `file:${node.path}` ? next[next.length - 1]?.id ?? null : current))
        return next
      })
      setStatus(`Deleted ${node.name}`)
      await refreshTree()
    } catch (err) {
      setStatus(`Delete failed: ${String(err)}`)
    }
  }, [refreshTree])

  const runSearch = useCallback(async () => {
    try {
      const results = await window.forgepilot.search(searchQuery)
      setSearchResults(results)
      setStatus(`Found ${results.length} result(s)`)
    } catch (err) {
      setStatus(`Search failed: ${String(err)}`)
    }
  }, [searchQuery])

  const runReplaceAll = useCallback(async () => {
    if (!searchQuery.trim()) {
      setStatus('Enter search text first')
      return
    }
    if (!window.confirm(`Replace all "${searchQuery}" with "${replaceQuery}" in workspace?`)) return
    try {
      const { files, occurrences } = await window.forgepilot.replaceAll(searchQuery, replaceQuery)
      for (const tab of tabs) {
        if (!tab.path) continue
        try {
          const content = await window.forgepilot.readFile(tab.path)
          setTabs((prev) => prev.map((t) => (t.path === tab.path ? { ...t, content, saved: content } : t)))
        } catch {
          // File may have been removed.
        }
      }
      setStatus(`Replaced ${occurrences} occurrence(s) in ${files} file(s)`)
      await refreshTree()
      setSearchResults(await window.forgepilot.search(searchQuery))
    } catch (err) {
      setStatus(`Replace failed: ${String(err)}`)
    }
  }, [searchQuery, replaceQuery, tabs, refreshTree])

  const commands: Command[] = useMemo(
    () => [
      { id: 'open-folder', label: 'File: Open Folder', run: () => void handleOpenFolder() },
      { id: 'new-file', label: 'File: New File', run: () => void handleNewFile() },
      { id: 'save', label: 'File: Save', run: () => void saveActive() },
      {
        id: 'close-tab',
        label: 'View: Close Active Tab',
        run: () => {
          if (activeId) closeTab(activeId)
        }
      },
      { id: 'refresh', label: 'Explorer: Refresh', run: () => void refreshTree() },
      { id: 'explorer', label: 'View: Show Explorer', run: () => setActivePanel('Explorer') },
      { id: 'search', label: 'View: Show Search', run: () => setActivePanel('Search') },
      {
        id: 'replace',
        label: 'Search: Replace All',
        run: () => {
          setActivePanel('Search')
          void runReplaceAll()
        }
      }
    ],
    [handleOpenFolder, handleNewFile, saveActive, activeId, closeTab, refreshTree, runReplaceAll]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void saveActive()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        void handleNewFile()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        void handleOpenFolder()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [saveActive, handleNewFile, handleOpenFolder])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">FP</span>
          <span className="brand-name">ForgePilot</span>
          <span className="brand-tag">Your Code. Your Models. Your Agents.</span>
        </div>
        <div className="topbar-right">
          <span className="pill">{info.channel}</span>
          <span className="muted">v{info.version}</span>
        </div>
      </header>
      <div className="shell">
        <aside className="activity-bar">
          {(['Explorer', 'Search'] as const).map((item) => (
            <button key={item} className={`activity-item ${activePanel === item ? 'active' : ''}`} title={item} onClick={() => setActivePanel(item)}>
              {item.slice(0, 2)}
            </button>
          ))}
          {['Git', 'Run', 'AI', 'Settings'].map((item) => (
            <button key={item} className="activity-item" title={`${item} (coming soon)`} onClick={() => setStatus(`${item} is not implemented yet`)}>
              {item.slice(0, 2)}
            </button>
          ))}
        </aside>
        <aside className="sidebar">
          <div className="panel-header">{activePanel.toUpperCase()}</div>
          {activePanel === 'Explorer' ? (
            <>
              <div className="sidebar-actions">
                <button className="toolbar-button" onClick={() => void handleOpenFolder()}>Open Folder</button>
                <button className="toolbar-button secondary" onClick={() => void refreshTree()} title="Refresh">Refresh</button>
              </div>
              {workspaceRoot ? (
                <div className="workspace-root" title={workspaceRoot}>{workspaceRoot}</div>
              ) : (
                <div className="empty-state">
                  <p className="empty-title">No folder open</p>
                  <p className="muted">Open a folder to start working.</p>
                </div>
              )}
              <div className="tree-container">
                <FileTree nodes={tree} onOpenFile={(node) => void handleOpenFile(node)} onRename={(n) => void handleRename(n)} onDelete={(n) => void handleDelete(n)} />
              </div>
            </>
          ) : (
            <div className="search-panel">
              <div className="sidebar-actions">
                <input className="search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search in files" onKeyDown={(e) => { if (e.key === 'Enter') void runSearch() }} />
                <button className="toolbar-button" onClick={() => void runSearch()}>Go</button>
              </div>
              <div className="sidebar-actions">
                <input className="search-input" value={replaceQuery} onChange={(e) => setReplaceQuery(e.target.value)} placeholder="Replace with" />
                <button className="toolbar-button secondary" onClick={() => void runReplaceAll()}>Replace All</button>
              </div>
              <div className="tree-container">
                <ul className="file-tree">
                  {searchResults.map((r, i) => (
                    <li key={`${r.path}:${r.line}:${i}`}>
                      <button className="tree-item tree-file" title={r.path} onClick={() => void handleOpenFile({ name: r.path.split(/[/\\]/).pop() || r.path, path: r.path, type: 'file' })}>
                        <span className="search-result-title">{r.path.split(/[/\\]/).pop()}:{r.line}</span>
                        <span className="search-result-preview">{r.preview}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </aside>
        <main className="main">
          <EditorWorkspace
            tabs={tabs}
            activeId={activeId}
            dirtyIds={dirtyIds}
            onSelectTab={setActiveId}
            onCloseTab={closeTab}
            onNewTab={() => void handleNewFile()}
            onChange={handleChange}
          />
        </main>
      </div>
      <footer className="statusbar">
        <span>{status}</span>
        <span className="spacer" />
        <span>{info.platform}</span>
        <span>ForgePilot</span>
      </footer>
      {paletteOpen ? <CommandPalette commands={commands} onClose={() => setPaletteOpen(false)} /> : null}
    </div>
  )
}

export default App
