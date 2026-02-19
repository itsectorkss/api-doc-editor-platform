import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    screenshotMode: false,
  }),
  actions: {
    toggleScreenshotMode() {
      this.screenshotMode = !this.screenshotMode
    },
    setScreenshotMode(v: boolean) {
      this.screenshotMode = v
    },
  },
})
