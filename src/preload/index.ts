import { contextBridge, ipcRenderer } from 'electron'

export type AppApi = {
  getVersion: () => Promise<string>
  getPlatform: () => Promise<string>
  getChannel: () => Promise<string>
}

const api: AppApi = {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
  getChannel: () => ipcRenderer.invoke('app:getChannel')
}

contextBridge.exposeInMainWorld('forgepilot', api)
