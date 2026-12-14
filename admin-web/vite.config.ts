import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // workspace 共享类型包（指向 shared/src/index.ts 源码，由 vite 直接转译）
      '@clotheshub/shared': fileURLToPath(new URL('../shared/src/index.ts', import.meta.url)),
    },
  },
})
