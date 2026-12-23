import { describe, it, expect } from 'vitest'
import { APP_NAME } from '../../src/shared/constants'

describe('shared constants', () => {
  it('exports app name', () => {
    expect(APP_NAME).toBe('ForgePilot')
  })
})
