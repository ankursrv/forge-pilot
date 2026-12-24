import { describe, expect, it } from 'vitest'
import { replaceOccurrences } from '../../src/shared/textSearch'
import { filterCommands, type Command } from '../../src/renderer/lib/commands'

describe('replaceOccurrences', () => {
  it('replaces all occurrences and counts them', () => {
    const result = replaceOccurrences('foo bar foo baz foo', 'foo', 'qux')
    expect(result.content).toBe('qux bar qux baz qux')
    expect(result.count).toBe(3)
  })

  it('returns unchanged content for an empty query', () => {
    const result = replaceOccurrences('abc', '', 'x')
    expect(result.content).toBe('abc')
    expect(result.count).toBe(0)
  })

  it('handles no matches', () => {
    const result = replaceOccurrences('abc', 'z', 'y')
    expect(result.content).toBe('abc')
    expect(result.count).toBe(0)
  })

  it('supports an empty replacement (deletion)', () => {
    const result = replaceOccurrences('a-b-c', '-', '')
    expect(result.content).toBe('abc')
    expect(result.count).toBe(2)
  })
})

describe('filterCommands', () => {
  const commands: Command[] = [
    { id: 'a', label: 'File: Save', run: () => {} },
    { id: 'b', label: 'File: Open Folder', run: () => {} },
    { id: 'c', label: 'View: Show Search', run: () => {} }
  ]

  it('returns all commands for an empty query', () => {
    expect(filterCommands(commands, '  ')).toHaveLength(3)
  })

  it('filters case-insensitively', () => {
    const result = filterCommands(commands, 'file:')
    expect(result.map((c) => c.id)).toEqual(['a', 'b'])
  })

  it('returns no results when nothing matches', () => {
    expect(filterCommands(commands, 'zzz')).toEqual([])
  })
})
