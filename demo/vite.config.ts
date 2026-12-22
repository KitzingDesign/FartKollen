import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const demoClient = fileURLToPath(new URL('./supabaseClient.ts', import.meta.url))

// Replaces the real Supabase client with the in-memory one. Only this config
// does so — `npm run dev` and `npm run build` never touch the demo folder.
function swapInDemoClient(): Plugin {
  return {
    name: 'demo-supabase-client',
    enforce: 'pre',
    resolveId(source) {
      return source.endsWith('/lib/supabaseClient') ? demoClient : null
    },
  }
}

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  cacheDir: 'node_modules/.vite-demo',
  plugins: [swapInDemoClient(), react()],
  optimizeDeps: { entries: ['index.html'] },
  server: { port: 5190 },
})
