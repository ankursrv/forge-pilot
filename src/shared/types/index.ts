export type FileNode = {
  name: string
  path: string
  type: 'file' | 'dir'
  children?: FileNode[]
}

export type SearchResult = {
  path: string
  line: number
  preview: string
}

export type AppSettings = {
  lastWorkspace: string | null
  openFiles: string[]
  activeFile: string | null
}
