
import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  devtools: {
    apply: 'serve',
  },

  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        planner: resolve(__dirname, 'planner.html'),
        map: resolve(__dirname, 'map.html'),
      },
    },
  },
})
