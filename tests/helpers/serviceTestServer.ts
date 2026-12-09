import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import type { AxiosInstance } from 'axios'

export async function createServiceTestServer() {
  const server = await createServer({
    configFile: false,
    envDir: false,
    resolve: { alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) } },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const api: AxiosInstance = (await server.ssrLoadModule('/src/services/api.ts')).default
  api.defaults.adapter = async (config) => { throw new Error('Unexpected request ' + config.url) }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null } })
  return { server, api }
}
