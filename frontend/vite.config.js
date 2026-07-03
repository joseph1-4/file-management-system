import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const target = env.VITE_API_TARGET || 'http://127.0.0.1:8001'

  return defineConfig({
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/login': {
          target,
          changeOrigin: true,
          rewrite: (path) => path
        },
        '/files': {
          target,
          changeOrigin: true,
          rewrite: (path) => path
        }
      }
    },
    build: {
      outDir: 'dist',
      sourcemap: false
    }
  })
}
