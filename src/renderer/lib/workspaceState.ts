import type { AppSettings } from '../../shared/types'
import type { EditorTab } from '../features/editor/editorTabs'

export function toSettings(
  workspaceRoot: string | null,
  tabs: EditorTab[],
  activeId: string | null
): AppSettings {
  const openFiles = tabs.filter((t) => t.path).map((t) => t.path as string)
  const active = tabs.find((t) => t.id === activeId)
  return {
    lastWorkspace: workspaceRoot,
    openFiles,
    activeFile: active?.path ?? null
  }
}
