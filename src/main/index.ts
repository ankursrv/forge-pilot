import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import { watch, existsSync, type FSWatcher } from 'fs'
import { FileService } from './services/fileService'
import { SettingsService } from './services/settingsService'

const isDev = !app.isPackaged
const fileService = new FileService()
const settingsService = new SettingsService()
let workspaceWatcher: FSWatcher | null = null

function watchWorkspace(root: string): void {
  workspaceWatcher?.close()
  workspaceWatcher = null
  try {
    workspaceWatcher = watch(root, { recursive: true }, () => {
      for (const win of BrowserWindow.getAllWindows()) {
        if (!win.isDestroyed()) win.webContents.send('workspace:changed')
      }
    })
    workspaceWatcher.on('error', () => {
      workspaceWatcher?.close()
      workspaceWatcher = null
    })
  } catch {
    // Watching can fail for large/permission-restricted trees; explorer refresh still works manually.
  }
}

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    show: false,
    title: 'ForgePilot',
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // needed for preload Node APIs in some electron-vite setups; keep surface minimal
      webSecurity: true
    }
  })

  win.on('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    // Only allow opening safe external URLs explicitly; block by default.
    if (url.startsWith('https://')) {
      shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (event, url) => {
    const devUrl = process.env['ELECTRON_RENDERER_URL']
    if (isDev && devUrl && url.startsWith(devUrl)) return
    // Prevent unexpected navigation
    const indexPath = join(__dirname, '../renderer/index.html')
    if (url.startsWith('file://') && existsSync(indexPath)) return
    event.preventDefault()
  })

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}

function registerIpc(): void {
  ipcMain.handle('app:getVersion', () => app.getVersion())
  ipcMain.handle('app:getPlatform', () => process.platform)
  ipcMain.handle('app:getChannel', () => {
    // Channel is build-config driven. Default to development for dev builds.
    return app.isPackaged ? (process.env.FORGEPILOT_CHANNEL || 'stable') : 'development'
  })

  ipcMain.handle('workspace:openFolder', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return null
    const selected = await fileService.openFolder(win)
    if (selected) watchWorkspace(selected)
    return selected
  })
  ipcMain.handle('workspace:readTree', async () => fileService.readTree())
  ipcMain.handle('workspace:setRoot', async (_event, root: string) => {
    const resolved = await fileService.useRoot(root)
    if (resolved) watchWorkspace(resolved)
    return resolved
  })
  ipcMain.handle('fs:readFile', async (_event, filePath: string) => fileService.readFile(filePath))
  ipcMain.handle('fs:writeFile', async (_event, filePath: string, content: string) => {
    await fileService.writeFile(filePath, content)
  })
  ipcMain.handle('fs:saveFileAs', async (event, suggestedName: string, content: string) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return null
    return fileService.saveFileAs(win, suggestedName, content)
  })
  ipcMain.handle('fs:createFile', async (_event, name: string) => fileService.createFile(name))
  ipcMain.handle('fs:renamePath', async (_event, oldPath: string, newName: string) => fileService.renamePath(oldPath, newName))
  ipcMain.handle('fs:deletePath', async (_event, targetPath: string) => fileService.deletePath(targetPath))
  ipcMain.handle('workspace:search', async (_event, query: string) => fileService.searchText(query))
  ipcMain.handle('workspace:replaceAll', async (_event, query: string, replacement: string) =>
    fileService.replaceAll(query, replacement)
  )

  ipcMain.handle('settings:get', async () => settingsService.get())
  ipcMain.handle('settings:set', async (_event, partial: Record<string, unknown>) => settingsService.set(partial))
}

app.whenReady().then(() => {
  registerIpc()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
