import { dialog, type BrowserWindow } from 'electron'
import fs from 'fs/promises'
import path from 'path'
import type { FileNode, SearchResult } from '../../shared/types'
import { replaceOccurrences } from '../../shared/textSearch'

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'dist-electron', 'out', 'release', '.vite'])

export class FileService {
  private workspaceRoot: string | null = null

  getWorkspaceRoot(): string | null {
    return this.workspaceRoot
  }

  setWorkspaceRoot(root: string): void {
    this.workspaceRoot = path.resolve(root)
  }

  async openFolder(win: BrowserWindow): Promise<string | null> {
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const selected = path.resolve(result.filePaths[0])
    this.setWorkspaceRoot(selected)
    return selected
  }

  async useRoot(root: string): Promise<string | null> {
    const resolved = path.resolve(root)
    try {
      const stat = await fs.stat(resolved)
      if (!stat.isDirectory()) return null
    } catch {
      return null
    }
    this.setWorkspaceRoot(resolved)
    return resolved
  }

  private assertInWorkspace(targetPath: string): string {
    const root = this.workspaceRoot
    if (!root) throw new Error('No workspace folder is open')
    const resolved = path.resolve(targetPath)
    const normalizedRoot = root.endsWith(path.sep) ? root : root + path.sep
    if (resolved !== root && !resolved.startsWith(normalizedRoot)) {
      throw new Error('Path is outside the workspace')
    }
    return resolved
  }

  async readTree(): Promise<FileNode[]> {
    const root = this.workspaceRoot
    if (!root) return []
    return this.readDir(root, 0)
  }

  private async readDir(dirPath: string, depth: number): Promise<FileNode[]> {
    if (depth > 5) return []
    let entries
    try {
      entries = await fs.readdir(dirPath, { withFileTypes: true })
    } catch {
      return []
    }
    const nodes: FileNode[] = []
    for (const entry of entries) {
      if (entry.name.startsWith('.') && entry.name !== '.env.example') continue
      if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) continue
      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        nodes.push({
          name: entry.name,
          path: fullPath,
          type: 'dir',
          children: await this.readDir(fullPath, depth + 1)
        })
      } else if (entry.isFile()) {
        nodes.push({ name: entry.name, path: fullPath, type: 'file' })
      }
    }
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
      return a.name.localeCompare(b.name)
    })
    return nodes
  }

  async readFile(filePath: string): Promise<string> {
    const resolved = this.assertInWorkspace(filePath)
    return fs.readFile(resolved, 'utf8')
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    const resolved = this.assertInWorkspace(filePath)
    await fs.writeFile(resolved, content, 'utf8')
  }

  async saveFileAs(win: BrowserWindow, suggestedName: string, content: string): Promise<string | null> {
    const root = this.workspaceRoot
    const result = await dialog.showSaveDialog(win, {
      defaultPath: root ? path.join(root, suggestedName) : suggestedName
    })
    if (result.canceled || !result.filePath) return null
    const target = path.resolve(result.filePath)
    if (root) {
      this.assertInWorkspace(target)
    }
    await fs.writeFile(target, content, 'utf8')
    return target
  }

  async createFile(name: string): Promise<string> {
    const root = this.workspaceRoot
    if (!root) throw new Error('No workspace folder is open')
    const safeName = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim()
    if (!safeName) throw new Error('Invalid file name')
    const target = this.assertInWorkspace(path.join(root, safeName))
    await fs.writeFile(target, '', { encoding: 'utf8', flag: 'wx' })
    return target
  }

  async renamePath(oldPath: string, newName: string): Promise<string> {
    const resolvedOld = this.assertInWorkspace(oldPath)
    const safeName = newName.replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim()
    if (!safeName) throw new Error('Invalid name')
    const target = this.assertInWorkspace(path.join(path.dirname(resolvedOld), safeName))
    await fs.rename(resolvedOld, target)
    return target
  }

  async deletePath(targetPath: string): Promise<void> {
    const resolved = this.assertInWorkspace(targetPath)
    const root = this.workspaceRoot
    if (root && resolved === root) throw new Error('Cannot delete workspace root')
    await fs.rm(resolved, { recursive: true, force: false })
  }

  async searchText(query: string, limit = 100): Promise<SearchResult[]> {
    const root = this.workspaceRoot
    if (!root || !query.trim()) return []
    const results: SearchResult[] = []
    await this.walkFiles(root, async (fullPath) => {
      if (results.length >= limit) return false
      let content: string
      try { content = await fs.readFile(fullPath, 'utf8') } catch { return true }
      const lines = content.split(/\r?\n/)
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(query)) {
          results.push({ path: fullPath, line: i + 1, preview: lines[i].trim().slice(0, 200) })
          if (results.length >= limit) return false
        }
      }
      return true
    })
    return results
  }

  async replaceAll(query: string, replacement: string): Promise<{ files: number; occurrences: number }> {
    const root = this.workspaceRoot
    if (!root || !query) return { files: 0, occurrences: 0 }
    let files = 0
    let occurrences = 0
    await this.walkFiles(root, async (fullPath) => {
      let content: string
      try { content = await fs.readFile(fullPath, 'utf8') } catch { return true }
      const result = replaceOccurrences(content, query, replacement)
      if (result.count === 0) return true
      try {
        await fs.writeFile(fullPath, result.content, 'utf8')
        files += 1
        occurrences += result.count
      } catch {
        // Skip files that cannot be written (locked/permission).
      }
      return true
    })
    return { files, occurrences }
  }

  // Walks text files in the workspace; onFile returns false to stop early.
  private async walkFiles(dirPath: string, onFile: (fullPath: string) => Promise<boolean>): Promise<boolean> {
    let entries
    try {
      entries = await fs.readdir(dirPath, { withFileTypes: true })
    } catch {
      return true
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.git')) continue
      if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) continue
      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        const keepGoing = await this.walkFiles(fullPath, onFile)
        if (!keepGoing) return false
      } else if (entry.isFile()) {
        if (/\.(png|jpg|jpeg|gif|ico|pdf|exe|dll|zip|tgz|woff2?|ttf|wasm)$/i.test(entry.name)) continue
        let stat
        try { stat = await fs.stat(fullPath) } catch { continue }
        if (stat.size > 512_000) continue
        const keepGoing = await onFile(fullPath)
        if (!keepGoing) return false
      }
    }
    return true
  }
}
