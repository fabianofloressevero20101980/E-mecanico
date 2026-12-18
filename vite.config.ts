import { defineConfig } from 'vite'
const host = process.env.CODEX_PREVIEW_HOST
export default defineConfig({
  preview: { allowedHosts: host ? [host] : [], port: 3000, strictPort: true },
  build: { chunkSizeWarningLimit: 700 },
  server: { watch: { ignored: ['**/public/pecas/**'] } },
})
