/// <reference types="vite/client" />

import type { AppSettings, FileNode, SearchResult } from '../shared/types'

export {}

declare global {
  interface Window {
    forgepilot: {
      getVersion: () => Promise<string>
      getPlatform: () => Promise<string>
      getChannel: () => Promise<string>
      openFolder: () => Promise<string | null>
      setWorkspaceRoot: (root: string) => Promise<string | null>
      readTree: () => Promise<FileNode[]>
      readFile: (filePath: string) => Promise<string>
      writeFile: (filePath: string, content: string) => Promise<void>
      saveFileAs: (suggestedName: string, content: string) => Promise<string | null>
      createFile: (name: string) => Promise<string>
      renamePath: (oldPath: string, newName: string) => Promise<string>
      deletePath: (targetPath: string) => Promise<void>
      search: (query: string) => Promise<SearchResult[]>
      replaceAll: (query: string, replacement: string) => Promise<{ files: number; occurrences: number }>
      getSettings: () => Promise<AppSettings>
      setSettings: (partial: Partial<AppSettings>) => Promise<AppSettings>
      onWorkspaceChanged: (callback: () => void) => () => void
    }
  }
}
