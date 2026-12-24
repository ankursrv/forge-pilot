import { useCallback, useEffect, useRef, useState } from 'react'
import { parseAnsi } from './ansi-parser'

const DEFAULT_CWD = '/'

type TerminalSessionTab = {
  id: string
  title: string
  cwd: string
}

function TerminalComponent() {
  const [tabs, setTabs] = useState<TerminalSessionTab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Initialize with a default terminal tab on mount
  useEffect(() => {
    const initTerminal = async () => {
      try {
        const result = await (window as any).forgepilot.ipcRenderer?.send('terminal:create')
        if (result && result.sessionId) {
          const tab: TerminalSessionTab = {
            id: result.sessionId,
            title: `terminal-${Date.now()}`,
            cwd: result.cwd || DEFAULT_CWD,
          }
          setTabs((prev) => [...prev, tab])
          setActiveTabId(tab.id)
        }
      } catch {
        // Ignore init failures
      }
    }
    void initTerminal()
  }, [])

  const createTerminalTab = useCallback(async () => {
    try {
      const result = await (window as any).forgepilot.ipcRenderer?.send('terminal:create')
      if (result && result.sessionId) {
        const tab: TerminalSessionTab = {
          id: result.sessionId,
          title: `terminal-${Date.now()}`,
          cwd: result.cwd || DEFAULT_CWD,
        }
        setTabs((prev) => [...prev, tab])
        setActiveTabId(tab.id)
      }
    } catch {
      // Ignore creation failures
    }
  }, [])

  const closeTerminalTab = useCallback((tabId: string) => {
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== tabId)
      // If closing active tab, switch to last remaining or first
      const nextId = activeTabId === tabId
        ? remaining.length > 0 ? remaining[remaining.length - 1].id : null
        : activeTabId
      setActiveTabId(nextId)
      return remaining
    })
    // Send close IPC
    try {
      ;(window as any).forgepilot.ipcRenderer?.send('terminal:close', { sessionId: tabId })
    } catch {
      // Ignore close failures
    }
  }, [activeTabId])

  const switchTab = useCallback((tabId: string) => {
    setActiveTabId(tabId)
  }, [])

  const handleTerminalOutput = useCallback((id: string, output: string) => {
    const tab = tabs.find((t) => t.id === id)
    if (tab) {
      // Tab could track output, but for now just acknowledge
    }
  }, [tabs])

  return (
    <div className="terminal-component">
      {/* Toolbar with New Terminal button */}
      <div className="terminal-toolbar">
        <button
          className="toolbar-button"
          onClick={() => void createTerminalTab()}
          title="New Terminal"
        >
          + Terminal
        </button>
      </div>

      {/* Tab bar */}
      <div className="terminal-tab-bar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`terminal-tab ${activeTabId === tab.id ? 'active' : ''}`}
            onClick={() => void switchTab(tab.id)}
            title={tab.title}
          >
            {tab.title}
            <span className="terminal-tab-close" onClick={(e) => {
              e.stopPropagation()
              void closeTerminalTab(tab.id)
            }}>×</span>
          </button>
        ))}
        {tabs.length === 0 && (
          <span className="terminal-tab inactive">No terminals</span>
        )}
      </div>

      {/* Terminal output area */}
      <div className="terminal-output" ref={terminalRef} role="region" aria-label="terminal output">
        {activeTabId ? (
          <div
            dangerouslySetInnerHTML={{ __html: parseAnsi('') }}
            className="terminal-canvas"
          />
        ) : (
          <div className="empty-state">
            <p className="empty-title">No terminal active</p>
            <p className="muted">Click '+ Terminal' to create a new terminal session</p>
          </div>
        )}
      </div>
    </div>
  )
}

export { TerminalComponent }