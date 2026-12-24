import { app } from 'electron'
import fs from 'fs/promises'
import path from 'path'
import type { AppSettings } from '../../shared/types'
import { DEFAULT_SETTINGS, mergeSettings } from '../../shared/settings'

export class SettingsService {
  private settingsPath = path.join(app.getPath('userData'), 'settings.json')
  private cache: AppSettings | null = null

  async get(): Promise<AppSettings> {
    if (this.cache) return this.cache
    try {
      const raw = await fs.readFile(this.settingsPath, 'utf8')
      this.cache = mergeSettings(JSON.parse(raw))
    } catch {
      this.cache = { ...DEFAULT_SETTINGS }
    }
    return this.cache
  }

  async set(partial: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.get()
    const next = mergeSettings({ ...current, ...partial })
    this.cache = next
    await fs.mkdir(path.dirname(this.settingsPath), { recursive: true })
    await fs.writeFile(this.settingsPath, JSON.stringify(next, null, 2), 'utf8')
    return next
  }
}
