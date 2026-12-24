import type { AppSettings } from './types'

export const DEFAULT_SETTINGS: AppSettings = {
  lastWorkspace: null,
  openFiles: [],
  activeFile: null
}

export function mergeSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS }
  const value = raw as Partial<Record<keyof AppSettings, unknown>>
  return {
    lastWorkspace: typeof value.lastWorkspace === 'string' ? value.lastWorkspace : null,
    openFiles: Array.isArray(value.openFiles)
      ? value.openFiles.filter((f): f is string => typeof f === 'string')
      : [],
    activeFile: typeof value.activeFile === 'string' ? value.activeFile : null
  }
}
