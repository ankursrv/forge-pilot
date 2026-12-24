import React from 'react'
import { filterCommands, type Command } from '../lib/commands'

export type { Command }

export function CommandPalette({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const [query, setQuery] = React.useState('')
  const [index, setIndex] = React.useState(0)
  const filtered = filterCommands(commands, query)
  const safeIndex = filtered.length === 0 ? 0 : Math.min(index, filtered.length - 1)

  const run = (command: Command | undefined) => {
    if (!command) return
    onClose()
    command.run()
  }

  return (
    <div className="palette-overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          className="palette-input"
          placeholder="Type a command…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            else if (e.key === 'ArrowDown') {
              e.preventDefault()
              setIndex((i) => Math.min(i + 1, filtered.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setIndex((i) => Math.max(i - 1, 0))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              run(filtered[safeIndex])
            }
          }}
        />
        <ul className="palette-list">
          {filtered.map((command, i) => (
            <li key={command.id}>
              <button
                className={`palette-item ${i === safeIndex ? 'active' : ''}`}
                onMouseEnter={() => setIndex(i)}
                onClick={() => run(command)}
              >
                {command.label}
              </button>
            </li>
          ))}
          {filtered.length === 0 ? <li className="palette-empty">No matching commands</li> : null}
        </ul>
      </div>
    </div>
  )
}
