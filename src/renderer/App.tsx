import { useEffect, useState } from 'react'

type AppInfo = { version: string; platform: string; channel: string }

function App() {
  const [info, setInfo] = useState<AppInfo>({ version: '...', platform: '...', channel: '...' })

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
          {['Explorer', 'Search', 'Git', 'Run', 'AI', 'Settings'].map((item) => (
            <button key={item} className="activity-item" title={item}>
              {item.slice(0, 2)}
            </button>
          ))}
        </aside>
        <aside className="sidebar">
          <div className="panel-header">EXPLORER</div>
          <div className="empty-state">
            <p className="empty-title">No folder open</p>
            <p className="muted">Open a folder to start working. (Phase 2)</p>
          </div>
        </aside>
        <main className="main">
          <div className="tabs">
            <div className="tab active">Welcome</div>
          </div>
          <div className="editor-area">
            <h1>ForgePilot</h1>
            <p className="lead">Independent AI-powered desktop code editor foundation.</p>
            <div className="cards">
              <div className="card">
                <h3>Phase 1 Foundation</h3>
                <p>Secure Electron shell, preload bridge, React UI, and build pipeline are being set up.</p>
              </div>
              <div className="card">
                <h3>Next: Core Editor</h3>
                <p>File explorer, Monaco editor, tabs, search, terminal, and Git integration come next.</p>
              </div>
              <div className="card">
                <h3>AI & Agents</h3>
                <p>Provider adapters, local/cloud models, and agent workflows will be added incrementally.</p>
              </div>
            </div>
            <div className="status-box">
              <div><strong>Platform:</strong> {info.platform}</div>
              <div><strong>Channel:</strong> {info.channel}</div>
              <div><strong>Version:</strong> {info.version}</div>
            </div>
          </div>
        </main>
      </div>
      <footer className="statusbar">
        <span>Ready</span>
        <span className="spacer" />
        <span>ForgePilot Foundation</span>
      </footer>
    </div>
  )
}

export default App
