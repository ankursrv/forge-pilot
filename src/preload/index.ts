import { contextBridge, ipcRenderer } from 'electron'
import type { AppSettings, FileNode, SearchResult } from '../shared/types'

export type AppApi = {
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

const api: AppApi = {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
  getChannel: () => ipcRenderer.invoke('app:getChannel'),
  openFolder: () => ipcRenderer.invoke('workspace:openFolder'),
  setWorkspaceRoot: (root: string) => ipcRenderer.invoke('workspace:setRoot', root),
  readTree: () => ipcRenderer.invoke('workspace:readTree'),
  readFile: (filePath: string) => ipcRenderer.invoke('fs:readFile', filePath),
  writeFile: (filePath: string, content: string) => ipcRenderer.invoke('fs:writeFile', filePath, content),
  saveFileAs: (suggestedName: string, content: string) => ipcRenderer.invoke('fs:saveFileAs', suggestedName, content),
  createFile: (name: string) => ipcRenderer.invoke('fs:createFile', name),
  renamePath: (oldPath: string, newName: string) => ipcRenderer.invoke('fs:renamePath', oldPath, newName),
  deletePath: (targetPath: string) => ipcRenderer.invoke('fs:deletePath', targetPath),
  search: (query: string) => ipcRenderer.invoke('workspace:search', query),
  replaceAll: (query: string, replacement: string) =>
    ipcRenderer.invoke('workspace:replaceAll', query, replacement),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (partial: Partial<AppSettings>) => ipcRenderer.invoke('settings:set', partial),
  onWorkspaceChanged: (callback: () => void) => {
    const listener = () => callback()
    ipcRenderer.on('workspace:changed', listener)
    return () => ipcRenderer.removeListener('workspace:changed', listener)
  }
}

contextBridge.exposeInMainWorld('forgepilot', api)
