/// <reference types="vite/client" />

export {}

declare global {
  interface Window {
    forgepilot: {
      getVersion: () => Promise<string>
      getPlatform: () => Promise<string>
      getChannel: () => Promise<string>
    }
  }
}
